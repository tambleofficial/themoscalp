# THE MO SCALP 배포본

입력 원본: 세이지뷰티SMP(더모스칼프잇) (1)/deploy

- Cloudflare Pages 프로젝트와 GitHub 저장소 이름: themoscalp
- 임시 공개 주소 및 canonical 기준: https://themoscalp.pages.dev/
- 통합 홈과 개별 페이지 6개: /, /brand, /smp, /case, /process, /contact, /education

## GitHub → Cloudflare Pages
1. ZIP을 풀고, 압축을 푼 폴더 **안의 파일과 폴더**를 GitHub 저장소 루트에 업로드하세요. index.html, _headers, _routes.json, functions 폴더가 같은 층에 있어야 합니다. 기존 저장소에 넣을 때 고객이 이미 수정한 content/*.json, assets/uploads 및 검색엔진 소유 확인 파일을 덮어쓰거나 삭제하지 마세요.
2. Cloudflare 대시보드 → Workers & Pages → 프로젝트에서 해당 GitHub 저장소를 연결하세요. 프레임워크 None, 빌드 명령 비움, 출력 디렉터리 /, 루트 디렉터리 기본값. 기존 라이브 프로젝트는 미리보기 브랜치로 먼저 검수하세요.
3. 기존 /edit 호환 파일을 포함했습니다. 편집 모드가 필요하면 Pages 환경에 CMS_PASSWORD와 해당 저장소 Contents 쓰기 권한이 있는 GITHUB_TOKEN을 Secret으로 설정하세요. 비밀번호·키는 이 ZIP에 없습니다.
4. 최종 도메인이 바뀌면 HTML canonical·공유 메타·구조화 데이터, sitemap.xml, rss.xml, robots.txt를 새 도메인으로 맞춘 뒤 제출하세요. themoscalp.com 연결이나 검색엔진 등록은 이 ZIP에 포함된 작업이 아닙니다.

## 배포 후 확인
- /sitemap.xml (7개 URL), /rss.xml (7개 항목), /robots.txt
- /favicon.ico, /favicon-tms-48.png, /favicon-tms-192.png, /apple-touch-icon.png
- /hero-v2.mp4, /hero-mobile-v2.mp4, /hero-poster-v2.webp. 기존 /hero.mp4 링크는 리디렉션으로 연결합니다.
- 원본의 미확정 후기 문구 및 사진 자리표시자는 임의로 채우지 않았습니다. 게시 전 실제 자료로 교체하거나 숨기세요.
