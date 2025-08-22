'use client';
import { useState, useMemo } from 'react';
import { countries as allCountries, codeToFlag } from '@/utils/countries';

interface CountrySelectorModalProps {
    selected: string;
    onSelect: (country: string) => void;
    placeholder?: string;
}

export default function CountrySelectorModal({ selected, onSelect, placeholder = "Select your Country" }: CountrySelectorModalProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    // Prepare countries with flags (memoized)
    const countries = useMemo(() => allCountries.map(c => ({ ...c, flag: codeToFlag(c.code) })), []);

    const countryCodes: { [key: string]: string } = useMemo(() => {
        const map: { [key: string]: string } = {};
        countries.forEach(c => { map[c.name] = c.code; });
        return map;
    }, [countries]);

    const handleSelect = (countryName: string) => {
        onSelect(countryName);
        setIsOpen(false);
        setSearchQuery('');
    };

    const getSelectedCode = () => countryCodes[selected] || '';
    const getSelectedName = () => selected || placeholder;
    const getSelectedFlag = () => {
        const country = countries.find(c => c.name === selected);
        return country ? country.flag : '';
    };

    const handleOpenModal = () => {
        setIsOpen(true);
        setSearchQuery('');
    };

    const handleCloseModal = () => {
        setIsOpen(false);
        setSearchQuery('');
    };

    // Filter countries based on search query
    const filteredCountries = useMemo(() => {
        const q = searchQuery.toLowerCase();
        return countries.filter(country =>
            country.name.toLowerCase().includes(q) ||
            country.code.toLowerCase().includes(q)
        );
    }, [countries, searchQuery]);

    return (
        <div style={{ width: '100%', marginBottom: '1rem', position: 'relative' }}>
            {/* Trigger Button */}
            <button
                onClick={handleOpenModal}
                style={{
                    width: '100%',
                    padding: '0.5rem 1rem',
                    borderRadius: '0.5rem',
                    backgroundColor: '#0000001C',
                    border: 'none',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    minHeight: '42px',
                    cursor: 'pointer',
                    transition: 'background-color 0.2s'
                }}
                type="button"
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    {getSelectedFlag() && <span style={{ fontSize: '1.2rem' }}>{getSelectedFlag()}</span>}
                    <span style={{ color: 'white', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{getSelectedName()}</span>
                </div>
                <svg width="12" height="8" viewBox="0 0 12 8" fill="none" style={{ color: 'white' }}>
                    <path d="M1 1L6 6L11 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
            </button>

            {/* Modal Overlay */}
            {isOpen && (
                <div 
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: 'rgba(0, 0, 0, 0.7)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 9999,
                        backdropFilter: 'blur(4px)'
                    }}
                    onClick={handleCloseModal}
                >
                    <div 
                        style={{
                            backgroundColor: 'rgba(0, 0, 0, 0.7)',
                            borderRadius: '1rem',
                            padding: '1.5rem',
                            maxWidth: '100vw',
                            width: '900px',
                            maxHeight: '80vh',
                            overflow: 'hidden',
                            display: 'flex',
                            flexDirection: 'column',
                            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.5)'
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: '1.5rem',
                            paddingBottom: '1rem',
                            borderBottom: '1px solid #333'
                        }}>
                            <h3 style={{ color: 'white', margin: 0, fontSize: '1.25rem', fontWeight: 600 }}>
                                Select Country
                            </h3>
                            <button 
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    color: 'white',
                                    fontSize: '1.5rem',
                                    cursor: 'pointer',
                                    padding: '0.25rem',
                                    borderRadius: '0.25rem'
                                }}
                                onClick={handleCloseModal}
                                type="button"
                            >
                                ×
                            </button>
                        </div>

                        {/* Search Bar */}
                        <div style={{
                            marginBottom: '1rem',
                            position: 'relative'
                        }}>
                            <input
                                type="text"
                                placeholder="Search countries..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                style={{
                                    width: '100%',
                                    padding: '0.75rem 1rem',
                                    paddingLeft: '2.5rem',
                                    borderRadius: '0.5rem',
                                    backgroundColor: '#2a2a2a',
                                    border: '1px solid #333',
                                    color: 'white',
                                    fontSize: '1rem',
                                    outline: 'none'
                                }}
                                autoFocus
                            />
                            <svg 
                                style={{
                                    position: 'absolute',
                                    left: '0.75rem',
                                    top: '50%',
                                    transform: 'translateY(-50%)',
                                    width: '1rem',
                                    height: '1rem',
                                    color: '#666'
                                }}
                                fill="none" 
                                stroke="currentColor" 
                                viewBox="0 0 24 24"
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </div>
                        
                        <div className='scrollbar-hide' style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                            gap: '0.75rem',
                            overflowY: 'auto',
                            maxHeight: '60vh'
                        }}>
                            {filteredCountries.length > 0 ? (
                                filteredCountries.map((country) => (
                                    <button
                                        key={country.code}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.75rem',
                                            padding: '0.75rem',
                                            backgroundColor: getSelectedCode() === country.code ? '#315591' : '#2a2a2a',
                                            border: 'none',
                                            borderRadius: '0.5rem',
                                            color: 'white',
                                            cursor: 'pointer',
                                            textAlign: 'left'
                                        }}
                                        onClick={() => handleSelect(country.name)}
                                        type="button"
                                    >
                                        <span style={{ fontSize: '1.5rem' }}>{country.flag}</span>
                                        <span style={{ fontWeight: 500 }}>{country.name}</span>
                                    </button>
                                ))
                            ) : (
                                <div style={{
                                    gridColumn: '1 / -1',
                                    textAlign: 'center',
                                    padding: '2rem',
                                    color: '#666',
                                    fontSize: '1rem'
                                }}>
                                    No countries found matching "{searchQuery}"
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}