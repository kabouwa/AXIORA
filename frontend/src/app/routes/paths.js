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

    customers: {
        index: p('customers'),
        create: p('customers/create'),
        update: (uuid = ':uuid') => p(`customers/${uuid}/edit`),
    },

    missions: p('missions'),

    consultants: p('consultants'),

    assignments: p('assignments'),

    timesheets: p('timesheets'),
}