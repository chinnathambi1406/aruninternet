// Money flow rules:
// cash_in      : physical cash received  -> Cash in hand +
// deposit      : cash -> bank            -> Cash -, bank +
// withdraw     : bank -> cash            -> bank -, Cash +
// transfer     : bank -> platform        -> bank -, platform +
// platform_use : platform balance used for customer work -> platform -
// income       : shop earning (commission/service). account empty = cash, else that account +
// expense      : shop cost. account empty = cash, else that account -
export function computeBalances(accounts, txs) {
  const bal = {};
  accounts.forEach((a) => { bal[String(a._id)] = a.opening || 0; });
  let cash = 0;
  const add = (id, v) => { if (id && String(id) in bal) bal[String(id)] += v; };
  for (const t of txs) {
    const a = t.account && (t.account._id || t.account);
    const b = t.toAccount && (t.toAccount._id || t.toAccount);
    switch (t.type) {
      case 'cash_in': cash += t.amount; break;
      case 'deposit': cash -= t.amount; add(a, t.amount); break;
      case 'withdraw': add(a, -t.amount); cash += t.amount; break;
      case 'transfer': add(a, -t.amount); add(b, t.amount); break;
      case 'platform_use': add(a, -t.amount); break;
      case 'income': a ? add(a, t.amount) : (cash += t.amount); break;
      case 'expense': a ? add(a, -t.amount) : (cash -= t.amount); break;
    }
  }
  return { cash, accounts: accounts.map((x) => ({ _id: x._id, name: x.name, kind: x.kind, opening: x.opening, balance: bal[String(x._id)] })) };
}
