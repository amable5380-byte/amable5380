"""
Claude API를 사용해 건축 숏폼 스크립트를 자동 생성합니다.
각 장면(scene)에 나레이션 텍스트와 이미지 생성용 프롬프트를 포함합니다.
"""

import json
import anthropic
from config import ANTHROPIC_API_KEY, SCENE_COUNT, SCENE_DURATION


client = anthropic.Anthropic(api_key=ANTHROPIC_API_KEY)


def generate_script(topic: str) -> dict:
    """
    건축 주제를 받아 숏폼 스크립트를 생성합니다.

    Returns:
        {
            "title": str,
            "description": str,
            "tags": list[str],
            "scenes": [
                {
                    "narration": str,       # TTS에 사용할 나레이션
                    "subtitle": str,        # 화면에 표시할 자막 (짧게)
                    "image_prompt": str     # Stability AI 이미지 생성 프롬프트 (영어)
                },
                ...
            ]
        }
    """
    system_prompt = """당신은 유튜브 숏폼 콘텐츠 전문 작가입니다.
채널명: 알뜰건잡 (알아두면 쓸데있는 건축 잡학사전)
채널 설명: "이 건물, 왜 이렇게 생겼을까? 정말 안전하긴 한 걸까?"

스타일:
- 시청자의 호기심을 강하게 자극하는 "만약에..." 또는 "왜?" 형식의 도입부
- 전문 지식을 쉽고 흥미롭게 설명
- 극적이고 몰입감 있는 나레이션
- 각 장면은 3~5초 분량 (짧고 임팩트 있게)

반드시 JSON 형식으로만 응답하세요."""

    user_prompt = f"""건축 주제: "{topic}"

위 주제로 유튜브 숏폼 영상 스크립트를 작성해주세요.
총 {SCENE_COUNT}개의 장면으로 구성하세요.

JSON 형식:
{{
  "title": "유튜브 업로드용 제목 (클릭률 높은 제목, 40자 이내)",
  "description": "유튜브 영상 설명 (150자 이내)",
  "tags": ["태그1", "태그2", "태그3", "태그4", "태그5"],
  "scenes": [
    {{
      "narration": "나레이션 텍스트 (자연스러운 구어체, 3~5초 분량)",
      "subtitle": "화면 자막 (15자 이내, 핵심만)",
      "image_prompt": "Stability AI image prompt in English, cinematic, architectural, dramatic lighting, photorealistic, 9:16 vertical"
    }}
  ]
}}

첫 번째 장면은 반드시 강한 훅(hook)으로 시작하세요."""

    response = client.messages.create(
        model="claude-opus-4-6",
        max_tokens=2000,
        messages=[{"role": "user", "content": user_prompt}],
        system=system_prompt,
    )

    raw = response.content[0].text.strip()

    # JSON 블록 추출
    if "```json" in raw:
        raw = raw.split("```json")[1].split("```")[0].strip()
    elif "```" in raw:
        raw = raw.split("```")[1].split("```")[0].strip()

    script = json.loads(raw)
    print(f"[스크립트] '{topic}' 스크립트 생성 완료 — {len(script['scenes'])}개 장면")
    return script
