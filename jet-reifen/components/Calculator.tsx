import React, { useState, useEffect, useMemo } from 'react';
import { SectionId, CalculatorState, VehicleCategory, RimType } from '../types';
import { PRICING_DATA, EXTRAS_PRICE } from '../constants';
import { Calculator, CheckCircle2, ThermometerSnowflake, Car, Bike, Truck, Info, Disc } from 'lucide-react';

interface CalculatorProps {
  onBookNow: (data: Partial<CalculatorState> & { estimatedPrice: number; summary: string }) => void;
}

const PriceCalculator: React.FC<CalculatorProps> = ({ onBookNow }) => {
  const [state, setState] = useState<CalculatorState>({
    serviceMode: 'montage',
    vehicleCategory: 'pkw',
    rimType: 'alu',
    rimSizeId: 'pkw-a-12-16',
    quantity: 4,
    onVehicle: true,
    wantsDisposal: false,
    wantsStorage: false,
    wantsKlimaservice: false,
  });

  // Derived Values: Get available sizes based on Category AND Rim Type
  const availableSizes = useMemo(() => {
    if (state.serviceMode === 'radwechsel') return [];
    const catData = PRICING_DATA.montage[state.vehicleCategory as keyof typeof PRICING_DATA.montage];
    if (!catData) return [];
    return catData[state.rimType as keyof typeof catData] || [];
  }, [state.serviceMode, state.vehicleCategory, state.rimType]);

  // Sync rimSizeId when dependencies change
  useEffect(() => {
    if (state.serviceMode === 'montage' && availableSizes.length > 0) {
      if (!availableSizes.find(s => s.id === state.rimSizeId)) {
        setState(prev => ({ ...prev, rimSizeId: availableSizes[0].id }));
      }
    }
  }, [state.vehicleCategory, state.rimType, state.serviceMode, availableSizes]);

  const calculateTotal = () => {
    let total = 0;
    let summaryParts: string[] = [];

    if (state.serviceMode === 'montage') {
      const selectedSize = availableSizes.find(s => s.id === state.rimSizeId);
      const basePricePerWheel = selectedSize?.price || 0;
      
      total += basePricePerWheel * state.quantity;
      const typeLabel = state.rimType === 'alu' ? 'Alufelge' : 'Stahlfelge';
      summaryParts.push(`Montage: ${state.quantity}x ${typeLabel} ${selectedSize?.label} (${basePricePerWheel.toFixed(2)}€/Rad)`);

      if (state.onVehicle) {
        let mountingSurcharge = 0;
        if (state.quantity === 4) mountingSurcharge = 20;
        else if (state.quantity === 2) mountingSurcharge = 10;
        else if (state.quantity === 1) mountingSurcharge = 5;
        
        total += mountingSurcharge;
        summaryParts.push(`Fahrzeugmontage: +${mountingSurcharge.toFixed(2)}€ Pauschale`);
      }
    } else {
      // Radwechsel Flatrate
      let flatPrice = PRICING_DATA.radwechsel.pkw;
      let label = 'PKW';
      
      if (state.vehicleCategory === 'suv') {
        flatPrice = PRICING_DATA.radwechsel.suv;
        label = 'SUV';
      } else if (state.vehicleCategory === 'transporter') {
        flatPrice = PRICING_DATA.radwechsel.transporter;
        label = 'Transporter';
      }
      
      total += flatPrice;
      summaryParts.push(`Radwechsel (Satz): ${label} (${flatPrice.toFixed(2)}€)`);
    }

    // Extras
    if (state.wantsDisposal) {
      const disposalPrice = EXTRAS_PRICE.disposal * state.quantity;
      total += disposalPrice;
      summaryParts.push(`Altreifenentsorgung: +${disposalPrice.toFixed(2)}€`);
    }
    if (state.wantsStorage) {
      total += EXTRAS_PRICE.storage;
      summaryParts.push(`Einlagerung: +${EXTRAS_PRICE.storage.toFixed(2)}€`);
    }
    if (state.wantsKlimaservice) {
      total += EXTRAS_PRICE.klimaservice;
      summaryParts.push(`Klimaservice: +${EXTRAS_PRICE.klimaservice.toFixed(2)}€`);
    }

    return { total, summary: summaryParts.join('\n') };
  };

  const { total: totalPrice, summary: priceSummary } = calculateTotal();

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('de-DE', { 
      style: 'currency', 
      currency: 'EUR' 
    }).format(val);
  };

  const handleBookClick = () => {
    onBookNow({
      ...state,
      estimatedPrice: totalPrice,
      summary: priceSummary
    });
  };

  return (
    <section id={SectionId.RECHNER} className="py-24 bg-jet-900 text-white relative">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-16 items-start">
          
          {/* Info Side */}
          <div className="lg:sticky lg:top-32">
            <div className="inline-flex items-center gap-2 text-brand-500 font-bold mb-4">
              <Calculator size={24} />
              <span>Transparente Preise 2024</span>
            </div>
            <h2 className="text-3xl md:text-5xl font-black italic uppercase mb-6 leading-tight">
              Was kostet<br />Ihr Service?
            </h2>
            <p className="text-gray-400 text-lg mb-8">
              Kalkulieren Sie Ihren Service in Echtzeit basierend auf Felgentyp und Fahrzeugkategorie.
            </p>
            <div className="space-y-6">
               <div className="flex items-start gap-4 bg-white/5 p-4 rounded-xl border border-white/10">
                  <div className="bg-brand-500/20 p-2 rounded-lg text-brand-500">
                    <Disc size={20} />
                  </div>
                  <div>
                    <h4 className="font-bold text-white mb-1">Stahl vs. Alu</h4>
                    <p className="text-sm text-gray-400">
                      Wir unterscheiden präzise zwischen Stahl- und Alufelgen, um Ihnen immer den fairsten Preis für den jeweiligen Montageaufwand zu bieten.
                    </p>
                  </div>
               </div>
               <div className="flex items-start gap-4 bg-white/5 p-4 rounded-xl border border-white/10">
                  <div className="bg-brand-500/20 p-2 rounded-lg text-brand-500">
                    <Info size={20} />
                  </div>
                  <div>
                    <h4 className="font-bold text-white mb-1">Fahrzeugmontage</h4>
                    <p className="text-sm text-gray-400">De- und Montage der Räder direkt am Fahrzeug: 5€ (1 Rad), 10€ (2 Räder), 20€ (4 Räder).</p>
                  </div>
               </div>
               <ul className="space-y-3 text-gray-300">
                <li className="flex items-center gap-3"><CheckCircle2 className="text-brand-500" size={18}/> Inklusive neuer Gummiventile</li>
                <li className="flex items-center gap-3"><CheckCircle2 className="text-brand-500" size={18}/> Inklusive Feinwuchten</li>
                <li className="flex items-center gap-3"><CheckCircle2 className="text-brand-500" size={18}/> Klimaservice ab 80,00 €</li>
              </ul>
            </div>
          </div>

          {/* Calculator Card */}
          <div className="bg-jet-800 rounded-2xl p-6 md:p-8 border border-gray-700 shadow-2xl">
            
            {/* 1. Service Mode Toggle */}
            <div className="mb-6">
              <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-3">Service-Art</label>
              <div className="grid grid-cols-2 gap-2 bg-jet-900 p-1 rounded-xl border border-gray-700">
                <button
                  onClick={() => setState(s => ({ ...s, serviceMode: 'montage' }))}
                  className={`py-3 px-4 rounded-lg font-bold text-sm transition-all ${state.serviceMode === 'montage' ? 'bg-brand-500 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                >
                  Reifenmontage
                </button>
                <button
                  onClick={() => setState(s => ({ ...s, serviceMode: 'radwechsel' }))}
                  className={`py-3 px-4 rounded-lg font-bold text-sm transition-all ${state.serviceMode === 'radwechsel' ? 'bg-brand-500 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                >
                  Radwechsel
                </button>
              </div>
            </div>

            {/* 2. Vehicle Category */}
            <div className="mb-6">
              <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-3">Fahrzeugtyp</label>
              <div className="grid grid-cols-4 gap-2">
                  <button
                    onClick={() => setState(s => ({ ...s, vehicleCategory: 'pkw' }))}
                    className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all ${state.vehicleCategory === 'pkw' ? 'border-brand-500 bg-brand-500/10 text-white' : 'border-gray-700 text-gray-400 hover:border-gray-500'}`}
                  >
                    <Car size={20} />
                    <span className="text-[10px] font-bold uppercase">PKW</span>
                  </button>
                  <button
                    onClick={() => setState(s => ({ ...s, vehicleCategory: 'suv' }))}
                    className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all ${state.vehicleCategory === 'suv' ? 'border-brand-500 bg-brand-500/10 text-white' : 'border-gray-700 text-gray-400 hover:border-gray-500'}`}
                  >
                    <Truck size={20} />
                    <span className="text-[10px] font-bold uppercase">SUV</span>
                  </button>
                  <button
                    onClick={() => setState(s => ({ ...s, vehicleCategory: 'transporter' }))}
                    className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all ${state.vehicleCategory === 'transporter' ? 'border-brand-500 bg-brand-500/10 text-white' : 'border-gray-700 text-gray-400 hover:border-gray-500'}`}
                  >
                    <Truck size={20} className="rotate-180" />
                    <span className="text-[10px] font-bold uppercase">Transp.</span>
                  </button>
                  <button
                    onClick={() => setState(s => ({ ...s, vehicleCategory: 'moto' }))}
                    className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all ${state.vehicleCategory === 'moto' ? 'border-brand-500 bg-brand-500/10 text-white' : 'border-gray-700 text-gray-400 hover:border-gray-500'}`}
                  >
                    <Bike size={20} />
                    <span className="text-[10px] font-bold uppercase">Moto</span>
                  </button>
              </div>
            </div>

            {/* 3. Rim Type (Stahl vs Alu) - Only for Montage */}
            {state.serviceMode === 'montage' && (
              <div className="mb-6">
                <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-3">Felgentyp</label>
                <div className="grid grid-cols-2 gap-2 bg-jet-900 p-1 rounded-xl border border-gray-700">
                  <button
                    onClick={() => setState(s => ({ ...s, rimType: 'stahl' }))}
                    className={`py-2 px-4 rounded-lg font-bold text-xs transition-all ${state.rimType === 'stahl' ? 'bg-gray-600 text-white' : 'text-gray-400 hover:text-white'}`}
                  >
                    Stahlfelge
                  </button>
                  <button
                    onClick={() => setState(s => ({ ...s, rimType: 'alu' }))}
                    className={`py-2 px-4 rounded-lg font-bold text-xs transition-all ${state.rimType === 'alu' ? 'bg-gray-600 text-white' : 'text-gray-400 hover:text-white'}`}
                  >
                    Alufelge
                  </button>
                </div>
              </div>
            )}

            {/* 4. Rim Sizes & Quantity (Only for Montage) */}
            {state.serviceMode === 'montage' && (
              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Felgengröße</label>
                  <select 
                    value={state.rimSizeId}
                    onChange={(e) => setState(s => ({ ...s, rimSizeId: e.target.value }))}
                    className="w-full bg-jet-900 border border-gray-600 rounded-lg p-3 text-white focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none cursor-pointer"
                  >
                    {availableSizes.map(size => (
                      <option key={size.id} value={size.id}>{size.label} ({formatCurrency(size.price)}/Rad)</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Anzahl</label>
                  <div className="flex bg-jet-900 border border-gray-600 rounded-lg overflow-hidden">
                    {[1, 2, 4].map((num) => (
                      <button
                        key={num}
                        onClick={() => setState(s => ({ ...s, quantity: num }))}
                        className={`flex-1 py-3 font-bold transition-colors ${state.quantity === num ? 'bg-brand-500 text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 5. Mounting Option (Only for Montage) */}
            {state.serviceMode === 'montage' && (
              <div className="mb-6">
                 <label className="flex items-center gap-4 p-4 bg-jet-900 rounded-xl border border-gray-700 cursor-pointer hover:border-gray-500 transition-colors">
                    <input 
                      type="checkbox" 
                      checked={state.onVehicle}
                      onChange={(e) => setState(s => ({ ...s, onVehicle: e.target.checked }))}
                      className="w-6 h-6 rounded text-brand-500 focus:ring-brand-500 bg-gray-700 border-gray-600"
                    />
                    <div className="flex-1">
                      <span className="block font-bold text-white text-sm">Räder am Fahrzeug montiert</span>
                      <span className="block text-xs text-gray-500">De-/Montage Pauschale inkludiert</span>
                    </div>
                 </label>
              </div>
            )}

            {/* 6. Extras */}
            <div className="space-y-3 mb-6">
              <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Zusatzleistungen</label>
              
              <label className="flex items-center justify-between p-4 bg-jet-900 rounded-xl border border-gray-700 cursor-pointer hover:border-gray-500 transition-colors">
                <span className="flex items-center gap-3">
                  <input 
                    type="checkbox" 
                    checked={state.wantsKlimaservice}
                    onChange={(e) => setState(s => ({ ...s, wantsKlimaservice: e.target.checked }))}
                    className="w-5 h-5 rounded text-brand-500 focus:ring-brand-500"
                  />
                  <span className="flex items-center gap-2 text-sm">
                    <ThermometerSnowflake size={16} className="text-blue-400" />
                    Klimaservice
                  </span>
                </span>
                <span className="font-bold text-xs text-gray-400">+{formatCurrency(EXTRAS_PRICE.klimaservice)}</span>
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1 p-3 bg-jet-900 rounded-xl border border-gray-700 cursor-pointer hover:border-gray-500 transition-colors">
                  <span className="flex items-center gap-2">
                    <input 
                      type="checkbox" 
                      checked={state.wantsDisposal}
                      onChange={(e) => setState(s => ({ ...s, wantsDisposal: e.target.checked }))}
                      className="w-4 h-4 rounded text-brand-500"
                    />
                    <span className="text-xs font-bold">Entsorgung</span>
                  </span>
                  <span className="text-[10px] text-gray-500 ml-6">+{formatCurrency(EXTRAS_PRICE.disposal)}/Rad</span>
                </label>

                <label className="flex flex-col gap-1 p-3 bg-jet-900 rounded-xl border border-gray-700 cursor-pointer hover:border-gray-500 transition-colors">
                  <span className="flex items-center gap-2">
                    <input 
                      type="checkbox" 
                      checked={state.wantsStorage}
                      onChange={(e) => setState(s => ({ ...s, wantsStorage: e.target.checked }))}
                      className="w-4 h-4 rounded text-brand-500"
                    />
                    <span className="text-xs font-bold">Einlagerung</span>
                  </span>
                  <span className="text-[10px] text-gray-500 ml-6">+{formatCurrency(EXTRAS_PRICE.storage)}/Saison</span>
                </label>
              </div>
            </div>

            {/* Total Footer */}
            <div className="border-t border-gray-700 pt-6">
              <div className="flex justify-between items-end mb-6">
                <span className="text-gray-400 font-medium text-sm">Geschätzter Gesamtpreis</span>
                <span className="text-4xl font-black text-brand-500">{formatCurrency(totalPrice)}</span>
              </div>

              <button 
                onClick={handleBookClick}
                className="w-full bg-brand-500 hover:bg-brand-600 text-white font-bold py-4 rounded-xl uppercase tracking-wider transition-all hover:scale-[1.02] active:scale-95 shadow-lg shadow-brand-500/20"
              >
                Termin anfragen
              </button>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
};

export default PriceCalculator;