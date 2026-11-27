import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { exchangeApi } from '../services/api';
import { useAuth } from './AuthContext';

const CURRENCY_STORAGE_KEY = 'isekai_currency';
const SUPPORTED_CURRENCIES = ['MXN', 'USD', 'JPY'];

const DEFAULT_RATES = {
    MXN: 1,
    USD: 0.058,
    JPY: 8.95
};

const CurrencyContext = createContext(null);

export function CurrencyProvider({ children }) {
    const { token } = useAuth();
    const [currency, setCurrencyState] = useState(() => {
        try {
            const saved = localStorage.getItem(CURRENCY_STORAGE_KEY);
            return SUPPORTED_CURRENCIES.includes(saved) ? saved : 'MXN';
        } catch {
            return 'MXN';
        }
    });
    const [rates, setRates] = useState(DEFAULT_RATES);
    const [source, setSource] = useState(null);
    const [updatedAt, setUpdatedAt] = useState(null);
    const [loadingRates, setLoadingRates] = useState(false);

    const setCurrency = useCallback((nextCurrency) => {
        if (!SUPPORTED_CURRENCIES.includes(nextCurrency)) return;
        setCurrencyState(nextCurrency);
        try {
            localStorage.setItem(CURRENCY_STORAGE_KEY, nextCurrency);
        } catch {
            // Ignora errores de almacenamiento
        }
    }, []);

    const refreshRates = useCallback(async () => {
        if (!token) return;
        setLoadingRates(true);
        try {
            const response = await exchangeApi.getRates();
            if (response?.data?.rates) {
                setRates(response.data.rates);
                setSource(response.data.source || 'live');
                setUpdatedAt(response.data.updatedAt || new Date().toISOString());
            }
        } catch {
            setSource((prev) => prev || 'fallback');
        } finally {
            setLoadingRates(false);
        }
    }, [token]);

    useEffect(() => {
        if (token) {
            refreshRates();
        }
    }, [token, refreshRates]);

    const convertPrice = useCallback(
        (amountMXN, targetCurrency = currency) => {
            const numericAmount = Number(amountMXN) || 0;
            const rate = rates[targetCurrency] ?? 1;
            return numericAmount * rate;
        },
        [currency, rates]
    );

    const formatPrice = useCallback(
        (amountMXN, targetCurrency = currency) => {
            const converted = convertPrice(amountMXN, targetCurrency);
            if (targetCurrency === 'JPY') {
                return new Intl.NumberFormat('ja-JP', {
                    style: 'currency',
                    currency: 'JPY',
                    maximumFractionDigits: 0
                }).format(converted);
            }
            if (targetCurrency === 'USD') {
                return new Intl.NumberFormat('en-US', {
                    style: 'currency',
                    currency: 'USD',
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                }).format(converted);
            }
            return `${new Intl.NumberFormat('es-MX', {
                style: 'currency',
                currency: 'MXN',
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }).format(converted)} MXN`;
        },
        [currency, convertPrice]
    );

    const value = useMemo(
        () => ({
            currency,
            setCurrency,
            supportedCurrencies: SUPPORTED_CURRENCIES,
            rates,
            source,
            updatedAt,
            loadingRates,
            refreshRates,
            convertPrice,
            formatPrice
        }),
        [currency, setCurrency, rates, source, updatedAt, loadingRates, refreshRates, convertPrice, formatPrice]
    );

    return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency() {
    const context = useContext(CurrencyContext);
    if (!context) {
        throw new Error('useCurrency debe utilizarse dentro de CurrencyProvider.');
    }
    return context;
}
