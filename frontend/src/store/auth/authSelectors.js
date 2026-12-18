export const authUserSelector = state => state.auth.user;

export const userLoadingSelector = state => state.auth.loading;

export const userErrorsSelector = state => state.auth.errors;

export const isAuthenticatedSelector = state => !!state.auth.user;