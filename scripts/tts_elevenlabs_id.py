#!/usr/bin/env python3
"""
Backward-compatible wrapper around scripts/tts_elevenlabs.py.
"""

from tts_elevenlabs import (  # noqa: F401
    DEFAULT_CACHE_DIR,
    DEFAULT_MODEL_ID,
    DEFAULT_OUTPUT_FORMAT,
    DEFAULT_VOICE_NAME,
    DEFAULT_VOICE_SETTINGS,
    DELIVERY_PRESETS,
    ELEVENLABS_API_BASE,
    MOOD_TO_DELIVERY,
    alignment_to_words,
    compute_cache_hash,
    find_voice_id_by_name,
    get_api_key,
    load_dotenv,
    main,
    resolve_model_id,
    resolve_voice_id,
    resolve_voice_settings,
    synthesize_elevenlabs,
)

if __name__ == "__main__":
    import sys

    sys.exit(main())
