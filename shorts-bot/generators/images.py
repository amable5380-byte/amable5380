"""
Stability AI API를 사용해 장면별 이미지를 생성합니다.
9:16 세로 비율 (유튜브 숏폼 규격)
"""

import os
import requests
from pathlib import Path
from config import STABILITY_API_KEY, OUTPUT_DIR


STABILITY_URL = "https://api.stability.ai/v1/generation/stable-diffusion-xl-1024-v1-0/text-to-image"


def generate_image(prompt: str, scene_index: int, job_id: str) -> str:
    """
    Stability AI로 이미지를 생성하고 파일 경로를 반환합니다.

    Args:
        prompt: 영어 이미지 생성 프롬프트
        scene_index: 장면 번호
        job_id: 작업 식별자 (영상별 고유 ID)

    Returns:
        생성된 이미지 파일 경로
    """
    # 건축 스타일 공통 강화 프롬프트
    enhanced_prompt = (
        f"{prompt}, "
        "cinematic dramatic lighting, photorealistic, ultra detailed, "
        "architectural photography, 8k resolution, "
        "professional composition, moody atmosphere"
    )

    negative_prompt = (
        "blurry, low quality, watermark, text, logo, "
        "cartoon, anime, drawing, ugly, deformed"
    )

    headers = {
        "Authorization": f"Bearer {STABILITY_API_KEY}",
        "Content-Type": "application/json",
        "Accept": "application/json",
    }

    payload = {
        "text_prompts": [
            {"text": enhanced_prompt, "weight": 1.0},
            {"text": negative_prompt, "weight": -1.0},
        ],
        "cfg_scale": 7,
        "height": 1344,   # 9:16 비율 (SDXL 지원 사이즈)
        "width": 768,
        "samples": 1,
        "steps": 30,
        "style_preset": "cinematic",
    }

    response = requests.post(STABILITY_URL, headers=headers, json=payload, timeout=60)

    if response.status_code != 200:
        raise RuntimeError(f"Stability AI 오류 {response.status_code}: {response.text}")

    data = response.json()
    image_b64 = data["artifacts"][0]["base64"]

    import base64
    image_bytes = base64.b64decode(image_b64)

    job_dir = Path(OUTPUT_DIR) / job_id / "images"
    job_dir.mkdir(parents=True, exist_ok=True)
    image_path = str(job_dir / f"scene_{scene_index:02d}.png")

    with open(image_path, "wb") as f:
        f.write(image_bytes)

    print(f"[이미지] 장면 {scene_index+1} 생성 완료 → {image_path}")
    return image_path


def generate_all_images(scenes: list, job_id: str) -> list[str]:
    """모든 장면의 이미지를 순서대로 생성합니다."""
    image_paths = []
    for i, scene in enumerate(scenes):
        path = generate_image(scene["image_prompt"], i, job_id)
        image_paths.append(path)
    return image_paths
