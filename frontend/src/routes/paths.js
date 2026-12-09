const DASHBOARDS = {
  CONTRIBUTOR: '/contributor',
  REVIEWER: '/reviewer',
}

export const dashboardPath = (role) => DASHBOARDS[role] ?? '/unauthorized'
