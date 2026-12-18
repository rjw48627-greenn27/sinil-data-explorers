# 신일 데이터 탐험대

데이터 분석 입문 학생을 위한 미션형·노코드 학습 웹앱입니다. 기획 문서는 상위 폴더의 `PRD_v1.2.md`를 보세요.
수업 전 점검·차시 운영·사전 테스트 방법은 [docs/수업운영안내.md](docs/수업운영안내.md)에 있습니다.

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

## 급식 데이터와 계산 엔진

- 데이터: `src/content/datasets/lunch-2026.csv` (수업용 가상 데이터 204행), 설명 카드는 같은 폴더의 `lunch-2026.json`
- 데이터를 다시 만들려면 `scripts/make-lunch-data.js`의 설정을 고친 뒤:

```powershell
npm run make-data
```

- 데이터를 바꾼 뒤에는 미션에 필요한 패턴(맛 점수 상관 1위, 국물류 온도 영향, 특식 최고, MAE 약 0.3~0.5점 등)이 그대로 나오는지 자동 테스트로 확인합니다:

```powershell
npm test
```

| 파일 | 하는 일 |
|---|---|
| `src/lib/dataset.js` | 앱에 포함된 CSV를 읽어 행으로 바꿈 |
| `src/lib/preprocess.js` | 결측치·이상치·중복 찾기, 학생의 처리 선택을 원본에 다시 적용 |
| `src/lib/stats.js` | 통계 카드, 그룹별 비교, 상관 순위 |
| `src/lib/ml.js` | 학습/평가 분할(고정 시드), 선형회귀, MAE |
| `src/lib/random.js` | 시드 고정 난수 |
| `src/lib/charts.js` | 미션 4 차트 4종(막대·선·산점도·히스토그램)의 데이터 만들기 |
| `src/lib/report.js` | 미션 1~5 기록을 모아 보고서 내용 만들기 (힌트 수는 넣지 않음) |
| `src/lib/capture.js` | 화면을 PDF(보고서, A4 쪽마다 캡처)·PNG(인증서)로 저장. 라이브러리는 저장할 때만 불러옴 |
| `src/lib/certificate.js` | 인증서 확인 코드 (참고용, 보안 인증 아님) |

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

미션 이름·주제·배지는 `src/content/missions/list.json`에 있습니다.

수업 운영 설정은 `src/content/settings.json`에서 바꿉니다.

| 값 | 뜻 |
|---|---|
| `saveReminderMinutes` | 앱을 연 뒤 몇 분 지나면 "탐험 일지를 저장하세요" 알림을 띄울지 (기본 40) |
| `xp` | 미션 완료·첫 시도 정답·해석 기록 때 주는 XP |
| `levels` | 레벨 이름과 필요한 XP (미션 6을 완료하면 `finalLevel`) | 따옴표(`"`)와 쉼표(`,`)를 지우지 않도록 조심하고, 고친 뒤에는 `npm run build`가 오류 없이 끝나는지 확인하세요.

## 배포 (Vercel)

1. 이 폴더를 GitHub 저장소에 올립니다.
2. vercel.com에서 「Add New → Project」로 그 저장소를 가져옵니다. 설정은 기본값(Framework: Vite) 그대로 두면 됩니다.
3. 이후에는 GitHub에 커밋을 올릴 때마다 자동으로 다시 배포됩니다.
