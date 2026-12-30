/** 사이트 대표 주소. 도메인을 바꾸면 여기만 고친다 */
export const SITE = "https://recipe.onel-pkjn.workers.dev/";

/** 레시피마다 따로 있는 공유용 주소. 열면 그 음식 사진과 이름이 미리보기로 뜬다 */
export const shareUrl = (id: string) => `${SITE}r/${id}/`;
export const postUrl = (id: string) => `${SITE}b/${id}/`;
