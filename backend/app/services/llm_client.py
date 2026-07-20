"""
llm_client.py — Low-level LLM provider callers and pure-Python JSON parser.

NO LLM calls are made from safe_json_parse. All JSON repair is deterministic Python.
"""
import json
import re
import logging
import httpx
from typing import Dict, Any, Union, List
from app.core.config import settings

logger = logging.getLogger(__name__)


class LLMGenerationError(Exception):
    """Custom exception for LLM API or JSON generation errors."""
    pass


# ---------------------------------------------------------------------------
# Pure-Python JSON Parser — NEVER calls an LLM
# ---------------------------------------------------------------------------

def safe_json_parse(raw_text: str) -> Union[Dict[str, Any], List]:
    """
    6-stage deterministic JSON parser with truncated JSON auto-repair. Zero LLM calls.

    Stage 1: json.loads() direct
    Stage 2: Strip markdown code fences, extract JSON block
    Stage 3: Regex repair (trailing commas, single quotes, unquoted keys,
             escaped newlines, duplicate commas)
    Stage 4: Non-strict json.loads (literal control chars in strings)
    Stage 5: Fix unescaped newlines inside quoted strings
    Stage 6: Truncated JSON auto-completion (balance quotes & brackets)
    """
    if not raw_text or not raw_text.strip():
        raise LLMGenerationError("Empty LLM response — nothing to parse.")

    # Reject plain-text error messages returned by API error handlers
    if "max completion tokens reached" in raw_text.lower() or "failed to generate json" in raw_text.lower():
        raise LLMGenerationError(f"LLM API returned error message instead of JSON: {raw_text[:150]}")

    # Stage 1: Direct parse
    try:
        return json.loads(raw_text.strip())
    except json.JSONDecodeError:
        pass

    cleaned = raw_text.strip()

    # Stage 2: Strip markdown code fences and extract JSON block
    if "```" in cleaned:
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned, flags=re.IGNORECASE)
        cleaned = re.sub(r"\s*```\s*$", "", cleaned)
        cleaned = cleaned.strip()

    # Extract outermost JSON object or array
    obj_match = re.search(r"(\{[\s\S]*\})", cleaned)
    arr_match = re.search(r"(\[[\s\S]*\])", cleaned)
    if obj_match:
        cleaned = obj_match.group(1)
    elif arr_match:
        cleaned = arr_match.group(1)

    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        pass

    # Stage 3: Regex-based repair
    repaired = cleaned
    # 3a. Remove line-ending backslashes (Groq line continuation artifact)
    repaired = re.sub(r"\\\s*\n", "\n", repaired)
    # 3b. Fix key=value or key=[ syntax (Groq artifact)
    repaired = re.sub(r'"?(\w+)"?\s*=\s*', r'"\1": ', repaired)
    # 3c. Fix stray escaped quotes \" -> "
    repaired = repaired.replace('\\"', '"')
    # 3d. Fix trailing quote after closing bracket e.g. ]" -> ] or }" -> }
    repaired = re.sub(r"([\]\}])\"", r"\1", repaired)
    # 3e. Remove trailing commas before } or ]
    repaired = re.sub(r",\s*([\}\]])", r"\1", repaired)
    # 3f. Replace single quotes with double quotes (only around keys/values)
    repaired = re.sub(r"(?<=[\{\[,:\s])'([^']*?)'(?=\s*[:,\}\]])", r'"\1"', repaired)
    # 3g. Add quotes around unquoted keys  e.g.  key: "value" -> "key": "value"
    repaired = re.sub(r'(?<=[{\[,\s])(\w+)\s*:', r'"\1":', repaired)
    # 3h. Remove duplicate commas
    repaired = re.sub(r",\s*,", ",", repaired)
    # 3i. Remove JavaScript-style comments // ...
    repaired = re.sub(r'//[^\n]*', '', repaired)
    # 3j. Fix invalid escape sequences (e.g. \' from Groq)
    repaired = repaired.replace("\\'", "'")
    repaired = re.sub(r'\\(?!["\\/bfnrtu])', r'\\\\', repaired)

    try:
        return json.loads(repaired)
    except json.JSONDecodeError:
        pass

    # Stage 4: Non-strict parse (allows literal control chars)
    try:
        return json.loads(repaired, strict=False)
    except json.JSONDecodeError:
        pass

    # Stage 5: Fix unescaped newlines/tabs inside quoted strings
    try:
        def _escape_in_strings(m):
            return m.group(0).replace("\n", "\\n").replace("\r", "\\r").replace("\t", "\\t")
        escaped = re.sub(r'"(?:[^"\\]|\\.)*"', _escape_in_strings, repaired, flags=re.DOTALL)
        return json.loads(escaped, strict=False)
    except json.JSONDecodeError:
        pass

    # Stage 6: Truncated JSON auto-completion (balance quotes & brackets)
    try:
        truncated = repaired.strip()
        # Balance string quotes if unclosed
        quote_count = truncated.count('"') - truncated.count('\\"')
        if quote_count % 2 != 0:
            truncated += '"'

        # Stack open brackets to balance
        stack = []
        in_string = False
        i = 0
        while i < len(truncated):
            char = truncated[i]
            if char == '"' and (i == 0 or truncated[i - 1] != '\\'):
                in_string = not in_string
            elif not in_string:
                if char in ('{', '['):
                    stack.append(char)
                elif char == '}':
                    if stack and stack[-1] == '{':
                        stack.pop()
                elif char == ']':
                    if stack and stack[-1] == '[':
                        stack.pop()
            i += 1

        # Strip trailing trailing commas/colons before appending closing brackets
        truncated = re.sub(r'[,:\s]+$', '', truncated)

        # Close in reverse order
        for bracket in reversed(stack):
            if bracket == '{':
                truncated += '}'
            elif bracket == '[':
                truncated += ']'

        logger.info("Stage 6: Truncated JSON repaired successfully by balancing quotes/brackets.")
        return json.loads(truncated, strict=False)
    except Exception:
        pass

    raise LLMGenerationError(f"Failed to parse LLM response as JSON after 6 stages: {raw_text[:200]}...")


# ---------------------------------------------------------------------------
# Gemini Raw Caller
# ---------------------------------------------------------------------------

def call_gemini_raw(system_prompt: str, user_prompt: str, response_mime_type: str = "application/json") -> str:
    """Calls Gemini 2.0 Flash via google-genai SDK with max token allocation."""
    api_key = settings.GEMINI_API_KEY
    if not api_key or api_key.strip() == "" or api_key == "your_gemini_api_key_here":
        raise LLMGenerationError("GEMINI_API_KEY is missing or not configured.")

    from google import genai
    from google.genai import types

    client = genai.Client(api_key=api_key)
    config = types.GenerateContentConfig(
        system_instruction=system_prompt if system_prompt else None,
        response_mime_type=response_mime_type if response_mime_type == "application/json" else None,
        temperature=0.7,
        max_output_tokens=8192,
    )

    response = client.models.generate_content(
        model="gemini-2.0-flash",
        contents=user_prompt,
        config=config,
    )

    if response and response.text:
        return response.text
    raise LLMGenerationError("Gemini API returned an empty response.")


# ---------------------------------------------------------------------------
# Groq Raw Caller
# ---------------------------------------------------------------------------

def call_groq_raw(system_prompt: str, user_prompt: str, response_mime_type: str = "application/json") -> str:
    """Calls Groq API with llama-3.3-70b-versatile → llama-3.1-8b-instant fallback."""
    api_key = settings.GROQ_API_KEY
    if not api_key or api_key.strip() == "" or api_key == "your_groq_api_key_here":
        raise LLMGenerationError("GROQ_API_KEY is missing or not configured.")

    from groq import Groq
    http_client = httpx.Client()
    client = Groq(api_key=api_key, http_client=http_client)

    response_format = {"type": "json_object"} if response_mime_type == "application/json" else None
    models_to_try = ["llama-3.3-70b-versatile", "llama-3.1-8b-instant"]

    last_error = None
    for model_name in models_to_try:
        formats_to_try = [response_format, None] if response_format else [None]
        for current_fmt in formats_to_try:
            try:
                completion = client.chat.completions.create(
                    model=model_name,
                    messages=[
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt},
                    ],
                    response_format=current_fmt,
                    temperature=0.7,
                    max_tokens=4096,
                )
                if completion.choices and completion.choices[0].message.content:
                    res_content = completion.choices[0].message.content
                    if "max completion tokens reached" in res_content.lower() or "failed to generate json" in res_content.lower():
                        raise LLMGenerationError(f"Groq output truncated/failed: {res_content[:150]}")
                    return res_content
            except Exception as err:
                last_error = err
                err_msg = str(err)

                if "413" in err_msg or "429" in err_msg or "rate_limit" in err_msg.lower() or "tpm" in err_msg.lower() or "tpd" in err_msg.lower():
                    if model_name == "llama-3.3-70b-versatile":
                        logger.info(f"Groq {model_name} rate-limited. Falling back to llama-3.1-8b-instant...")
                        break
                    raise

                if "json_validate_failed" in err_msg or "Failed to generate JSON" in err_msg:
                    match = re.search(r"['\"]failed_generation['\"]:\s*['\"]([\s\S]*)['\"]", err_msg)
                    if match:
                        raw_failed = match.group(1).replace("\\n", "\n").replace('\\"', '"')
                        # Only return raw_failed if it actually starts with valid JSON syntax
                        if raw_failed.strip().startswith(("{", "[")):
                            return raw_failed
                    if current_fmt is not None:
                        continue

                raise

    raise LLMGenerationError(f"Groq API call failed: {str(last_error)}")


# ---------------------------------------------------------------------------
# Streaming helper (Groq → Gemini fallback)
# ---------------------------------------------------------------------------

def stream_llm(system_prompt: str, user_prompt: str):
    """Generator yielding streamed text tokens from Groq (with fallback to Gemini)."""
    try:
        api_key = settings.GROQ_API_KEY
        if api_key and api_key.strip() != "" and api_key != "your_groq_api_key_here":
            from groq import Groq
            client = Groq(api_key=api_key)
            completion = client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt},
                ],
                stream=True,
                max_tokens=4096,
            )
            for chunk in completion:
                if chunk.choices and chunk.choices[0].delta.content:
                    yield chunk.choices[0].delta.content
            return
    except Exception as e:
        logger.warning(f"Groq streaming failed ({e}). Falling back to Gemini...")

    res = call_gemini_raw(system_prompt, user_prompt, response_mime_type="text/plain")
    yield res
