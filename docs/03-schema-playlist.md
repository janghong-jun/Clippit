# 재생목록 스키마 선택지 비교

## 문제

단일 `video_id` + `UNIQUE (category_id, video_id)` 는 다음을 구분하지 못합니다.

- 동영상: `watch?v=VIDEO`
- 재생목록: `watch?list=PLAYLIST` (v 생략 가능)
- 혼합 URL: `watch?v=VIDEO&list=PLAYLIST`

재생목록을 **playlist_id** 로 저장하면 동영상과 충돌하지 않습니다.

## 안 A — `link_type` + `playlist_id` (채택)

| 항목 | 내용 |
|------|------|
| 컬럼 | `link_type` (`video` \| `playlist`), `video_id`, `playlist_id` |
| 중복 방지 | 부분 유니크 인덱스 2개 (카테고리 × 비디오 / 카테고리 × 재생목록) |
| 혼합 URL | 사용자가 재생목록으로 등록 시 `link_type=playlist`, `playlist_id` 저장; `v=` 가 있으면 표시용·썸네일용으로만 활용 가능 |
| oEmbed | playlist는 oEmbed 실패 가능성 큼 → 제목 수동·기본 썸네일 폴백 |

**1차 구현 범위**: 스키마는 A를 반영하고, UI·파서는 **video 먼저** 완성 후 playlist 파싱·등록을 이어서 추가 가능.

## 안 B — 1차 video만 (스키마 단순)

| 항목 | 내용 |
|------|------|
| 스키마 | `video_id` NOT NULL, `UNIQUE (category_id, video_id)` |
| 재생목록 | `list=` 포함 URL은 **등록 거부** 또는 첫 videoId만 추출(정책 혼란) |
| 장점 | 마이그레이션·CRUD 단순 |
| 단점 | 기획상 재생목록 지원 요구와 어긋남, 추후 마이그레이션 필요 |

## 결정

**안 A 채택** (`001_initial_schema.sql`). 기능 플래그 없이도 video-only 클라이언트는 `link_type=video` 만 insert 하면 됩니다.