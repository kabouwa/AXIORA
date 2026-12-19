// Path Builder
const p = (path, perfix= 'app') => `${ perfix ? `/${perfix}` : ''}/${path}`;

export const paths = {
    home: p('', null),
    homeSections: {
        hero: p('#hero', null),
        services: p('#services', null),
        approach: p('#approach', null),
        whyAxiora: p('#why-axiora', null),
    },
    
    login: p('login'),

    dashboard: p('dashboard'),

    profile: p('profile'),

    users: {
        index: p('users'),
        create: p('users/create'),
        update: (uuid = ':uuid') => p(`users/${uuid}/edit`),
    },

    customers: {
        index: p('customers'),
        create: p('customers/create'),
        update: (uuid = ':uuid') => p(`customers/${uuid}/edit`),
    },

    missions: {
        index: p('missions'),
        create: p('missions/create'),
        update: (uuid = ':uuid') => p(`missions/${uuid}/edit`),
    },

    assignments: p('assignments'),

    timesheets: p('timesheets'),
}