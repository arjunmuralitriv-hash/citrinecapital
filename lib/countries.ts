// Country names for forms, in English, and the currency an owner there most likely thinks in (a default they can change).
const CODES = "AF AL DZ AD AO AG AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI KH CM CA CV CF TD CL CN CO KM CG CR HR CU CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT HN HU IS IN ID IR IQ IE IL IT CI JM JP JO KZ KE KI KW KG LA LV LB LS LR LY LI LT LU MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM NA NR NP NL NZ NI NE NG KP MK NO OM PK PW PS PA PG PY PE PH PL PT QA RO RU RW KN LC VC WS SM ST SA SN RS SC SL SG SK SI SB SO ZA KR SS ES LK SD SR SE CH SY TJ TZ TH TL TG TO TT TN TR TM TV UG UA AE GB US UY UZ VU VE VN YE ZM ZW".split(" ");
const names = new Intl.DisplayNames(["en"], { type: "region" });
const BY_NAME = new Map(CODES.map((c) => [names.of(c)!, c] as const));
export const COUNTRIES = [...BY_NAME.keys()].sort((a, b) => a.localeCompare(b, "en"));

export const CURRENCIES = ["INR", "USD", "EUR", "GBP", "AED", "AUD", "CHF", "IDR", "JPY", "KES", "LKR", "MAD", "MUR", "MVR", "MYR", "NPR", "OMR", "PHP", "QAR", "SAR", "SCR", "SGD", "THB", "TRY", "TZS", "VND", "ZAR"] as const;
const EURO = "AT BE CY DE EE ES FI FR GR HR IE IT LT LU LV MC MT NL PT SI SK SM AD ME".split(" ");
const OWN: Record<string, string> = { IN: "INR", GB: "GBP", AE: "AED", AU: "AUD", CH: "CHF", ID: "IDR", JP: "JPY", KE: "KES", LK: "LKR", MA: "MAD", MU: "MUR", MV: "MVR", MY: "MYR", NP: "NPR", OM: "OMR", PH: "PHP", QA: "QAR", SA: "SAR", SC: "SCR", SG: "SGD", TH: "THB", TR: "TRY", TZ: "TZS", VN: "VND", ZA: "ZAR" };
/** The currency to start from for a country typed into the form; undefined until the name is one we know. */
export function currencyFor(country: string): string | undefined {
  const c = [...BY_NAME].find(([n]) => n.toLowerCase() === country.trim().toLowerCase())?.[1];
  return c && (EURO.includes(c) ? "EUR" : (OWN[c] ?? "USD"));
}
