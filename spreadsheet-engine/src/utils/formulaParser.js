export function getReferences(formula) {
  const regex = /[A-J](10|[1-9])/g;
  return formula.match(regex) || [];
}
