export const UNIVERSITY_EMAIL_DOMAIN = "@must.ac.ug";

export const COGNITO_CLIENT_ID = "4g28rbg9v44rq8edq8bhac1417";
export const COGNITO_AUTHORITY = "https://cognito-idp.eu-north-1.amazonaws.com/eu-north-1_EqaJ4dK38";
export const COGNITO_HOSTED_UI_DOMAIN = "https://eu-north-1eqaj4dk38.auth.eu-north-1.amazoncognito.com";
export const COGNITO_REDIRECT_URI = "https://d2x0gmu4z9nknt.cloudfront.net";

export const cognitoAuthConfig = {
  authority: COGNITO_AUTHORITY,
  client_id: COGNITO_CLIENT_ID,
  redirect_uri: COGNITO_REDIRECT_URI,
  post_logout_redirect_uri: COGNITO_REDIRECT_URI,
  response_type: "code",
  scope: "email openid phone"
};

export function signOutRedirect(): void {
  window.location.href = `${COGNITO_HOSTED_UI_DOMAIN}/logout?client_id=${COGNITO_CLIENT_ID}&logout_uri=${encodeURIComponent(COGNITO_REDIRECT_URI)}`;
}
