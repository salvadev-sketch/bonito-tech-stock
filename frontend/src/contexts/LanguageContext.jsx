import { createContext, useContext, useState, useEffect } from 'react';

// NOTE: Kirundi ("rn") strings below are a best-effort machine translation.
// Please have a native speaker review them before relying on them daily —
// nuance and correct spelling matter a lot for a shop attendant's UI.
const translations = {
  en: {
    home: 'Home',
    logout: 'Logout',
    whatSelling: 'What are you selling?',
    viewStock: 'View Stock',
    mySales: 'My Sales',
    selectPhoneModel: 'Select Phone Model',
    searchModelPlaceholder: 'Search model or name...',
    noMatchingModels: 'No matching models',
    forModel: 'For',
    inStock: 'in stock',
    noProductsFound: 'No products found here yet.',
    currentStock: 'Current Stock',
    mySalesHistory: 'My Sales History',
    noSalesYet: 'No recorded sales yet.',
    confirmSale: 'Confirm Sale',
    quantity: 'Quantity',
    cancel: 'Cancel',
    confirmSaleBtn: 'Confirm Sale',
    sellOne: 'Sell 1',
    soldMsg: (qty, name) => `Sold ${qty} × ${name}`,
    stockOutFailed: 'Stock out failed',
    saleFailed: 'Failed',
    stockTracker: 'Stock Tracker',
    email: 'Email',
    password: 'Password',
    login: 'Login',
    loggingIn: 'Logging in...',
    loginFailed: 'Login failed',
    firstTime: 'First time setting up?',
    createOwnerAccount: 'Create owner account',
  },
  rn: {
    home: 'Ku ntango',
    logout: 'Gusohoka',
    whatSelling: 'Ni igiki ugurisha?',
    viewStock: 'Raba ibicuruzwa',
    mySales: 'Ivyo nagurishije',
    selectPhoneModel: 'Hitamwo ubwoko bw\u2019iterefone',
    searchModelPlaceholder: 'Rondera ubwoko canke izina...',
    noMatchingModels: 'Nta bwoko buhuye n\u2019ico urondera',
    forModel: 'Kuri',
    inStock: 'birasigaye',
    noProductsFound: 'Nta gicuruzwa kiraboneka ng\u2019aha.',
    currentStock: 'Ibicuruzwa bisigaye',
    mySalesHistory: 'Amateka y\u2019ivyo nagurishije',
    noSalesYet: 'Nta kintu kigurishijwe kiraboneka.',
    confirmSale: 'Emeza igurisha',
    quantity: 'Umubare',
    cancel: 'Hagarika',
    confirmSaleBtn: 'Emeza igurisha',
    sellOne: 'Gurisha 1',
    soldMsg: (qty, name) => `Wagurishije ${qty} \u00d7 ${name}`,
    stockOutFailed: 'Igurisha ntiryakunze',
    saleFailed: 'Ntibyakunze',
    stockTracker: 'Igenzura ry\u2019ibicuruzwa',
    email: 'Email',
    password: 'Ijambo ry\u2019ibanga',
    login: 'Injira',
    loggingIn: 'Kwinjira...',
    loginFailed: 'Kwinjira ntibyakunze',
    firstTime: 'Ubu ni bwo mwatanguye?',
    createOwnerAccount: 'Kora konte y\u2019umukoresha',
  },
};

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try { return localStorage.getItem('bonito_lang') || 'rn'; } catch { return 'rn'; }
  });

  useEffect(() => {
    try { localStorage.setItem('bonito_lang', lang); } catch { /* ignore */ }
  }, [lang]);

  const t = (key, ...args) => {
    const dict = translations[lang] || translations.rn;
    const entry = dict[key] ?? translations.en[key] ?? key;
    return typeof entry === 'function' ? entry(...args) : entry;
  };

  const toggleLang = () => setLang(l => (l === 'rn' ? 'en' : 'rn'));

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
