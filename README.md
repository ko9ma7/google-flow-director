# Google Flow Director (구글 플로우 장면 연출 스튜디오)

구글 플로우(**Google Flow · Veo 3.1 · SceneBuilder**)로 AI 영상을 만들 때, 카테고리만 골라 **영화 같은 카메라 무빙·조명·네이티브 오디오·멀티-씬 이어붙이기 프롬프트**를 완성해 주는 무료 웹서비스입니다.

- **라이브 웹서비스 (GitHub Pages)**: https://ko9ma7.github.io/google-flow-director/
- **제작 / 가이드 블로그**: [KO9MA LAB (blog.naver.com/ko9ma7)](https://blog.naver.com/ko9ma7)

## 주요 기능

1. **6대 카테고리 장면 연출 빌더**
   - 제작 모드 (`Frames to Video`, `Ingredients to Video`, `Text to Video`, `SceneBuilder Extend`, `Jump To`)
   - 장르/분위기, 샷 사이즈 & 앵글, 카메라 무빙(1컷 1동작 원칙), 조명/렌즈, Veo 3.1 3중 오디오 레이어, 씬 연결 전략
2. **내 사진 업로드 & 뷰파인더 카메라 무빙 프리뷰**
   - 보유한 사진을 뷰파인더 공간에 올려두고 16:9 / 9:16(쇼츠) / 1:1 비율에서 선택한 카메라 무빙(Dolly In, Orbit, Tracking, Pan, Tilt, Handheld)을 즉석에서 시뮬레이션할 수 있습니다.
3. **사진 → 영상 멀티-씬 이어붙이기 쇼케이스 & 타임라인**
   - 비 오는 카페(16초), 제품 광고(16초), 서울 야간 인물 추적(16초) 3종 실전 예시 제공
   - 여러 개의 8초 씬을 타임라인에 쌓아 전체 시퀀스 프롬프트를 한 번에 복사할 수 있습니다.

## 로컬 실행

별도의 빌드 도구가 필요 없는 순수 HTML/CSS/JS 정적 웹앱입니다. `index.html`을 브라우저로 열거나 로컬 정적 서버로 실행하면 됩니다.

```bash
python -m http.server 8080
```
