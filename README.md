# 신일 데이터 탐험대

데이터 분석 입문 학생을 위한 미션형·노코드 학습 웹앱입니다. 기획 문서는 상위 폴더의 `PRD_v1.2.md`를 보세요.

- 로그인·서버·DB가 없는 **정적 사이트**입니다. 모든 계산과 저장은 학생 브라우저 안에서 합니다.
- 기술: React + Vite, Tailwind CSS, React Router, Pretendard(앱 안에 포함)

## 내 컴퓨터에서 실행하기

처음 한 번만:

```powershell
npm install
```

개발 화면 띄우기 (주소: http://localhost:5173):

```powershell
npm run dev
```

배포용 파일 만들기 (결과는 `dist/` 폴더):

```powershell
npm run build
```

## 화면 주소

| 주소 | 화면 |
|---|---|
| `/` | 시작 |
| `/map` | 탐험 지도 |
| `/mission/0` ~ `/mission/6` | 미션 실습 |
| `/report` | 탐험 보고서 |
| `/certificate` | 완료 인증서 |

`vercel.json`이 모든 주소를 `index.html`로 보내므로, 하위 주소를 직접 열거나 새로고침해도 404가 나지 않습니다.

## 문구 고치기

미션 이름·주제·배지는 `src/content/missions/list.json`에 있습니다. 따옴표(`"`)와 쉼표(`,`)를 지우지 않도록 조심하고, 고친 뒤에는 `npm run build`가 오류 없이 끝나는지 확인하세요.

## 배포 (Vercel)

1. 이 폴더를 GitHub 저장소에 올립니다.
2. vercel.com에서 「Add New → Project」로 그 저장소를 가져옵니다. 설정은 기본값(Framework: Vite) 그대로 두면 됩니다.
3. 이후에는 GitHub에 커밋을 올릴 때마다 자동으로 다시 배포됩니다.
