// Path Builder
const p = (path, perfix= 'app') => `${ perfix ? `/${perfix}` : ''}/${path}`;

export const paths = {
    home: p('', null),
    login: p('login'),
    dashboard: p('dashboard'),
}