'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Form, Input, Select, Radio, Checkbox, DatePicker,
  InputNumber, message, ConfigProvider,
} from 'antd';
import { api } from '@/lib/api';
import dayjs from 'dayjs';

const { Option } = Select;
const { TextArea } = Input;

const BEHAVIOURS = [
  'Playful', 'Fussy', 'Knows commands', 'Barks a lot', 'Chewing habit',
  'Sensitive to touch', 'Food guarding', 'Resource guarding',
  'Aggressive towards dogs', 'Aggressive towards people',
  'Nervous/Anxious with other dogs', 'Nervous/Anxious with new people',
  'Separation anxiety', 'Mounting other dogs',
];
const MEAL_TIMES = ['Early Morning', 'Morning', 'Afternoon', 'Evening', 'Night'];
const DIET_OPTIONS = ['Dry kibble', 'Wet food', 'Raw food', 'Home cooked', 'Mixed'];
const ADD_ONS = ['Tick and Flea Bath', 'De-Shedding Treatment', 'Medicated Bath'];
const COUNTRIES = ['India', 'USA', 'UK', 'Australia', 'Canada', 'Singapore', 'UAE'];
const TOTAL_STEPS = 9;

const STEP_META = [
  { label: 'Owner',       subtitle: 'Tell us about yourself' },
  { label: 'Pets Setup',  subtitle: 'How many companions?' },
  { label: 'Address',     subtitle: 'Where do you live?' },
  { label: 'Pet Details', subtitle: 'About your furry friend' },
  { label: 'Meals',       subtitle: 'Feeding schedule' },
  { label: 'Vaccination', subtitle: 'Health records' },
  { label: 'Medical',     subtitle: 'Vet & guardian info' },
  { label: 'Services',    subtitle: 'Book a service' },
  { label: 'Review',      subtitle: 'Almost done!' },
];

/* ─── Stepper ─────────────────────────────────────────────────────────────── */
function Stepper({ current }) {
  return (
    <div className="ob-stepper">
      <div className="ob-stepper-track">
        {STEP_META.map((s, i) => (
          <div key={i} className={`ob-step-node ${i < current ? 'done' : i === current ? 'active' : ''}`}>
            <div className="ob-step-dot">
              {i < current ? <CheckIcon /> : <span>{i + 1}</span>}
            </div>
            {i < TOTAL_STEPS - 1 && (
              <div className={`ob-step-line ${i < current ? 'filled' : ''}`} />
            )}
          </div>
        ))}
      </div>
      <div className="ob-progress-bar">
        <div className="ob-progress-fill" style={{ width: `${(current / (TOTAL_STEPS - 1)) * 100}%` }} />
      </div>
    </div>
  );
}

function CheckIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ─── Pet Tab Bar ─────────────────────────────────────────────────────────── */
function PetTabs({ pets, activeTab, onSelect }) {
  return (
    <div className="ob-pet-tabs">
      {pets.map((p, i) => (
        <button
          key={i}
          type="button"
          onClick={() => onSelect(i)}
          className={`ob-pet-tab ${activeTab === i ? 'active' : ''}`}
        >
          {p.name || `Pet ${i + 1}`}
        </button>
      ))}
    </div>
  );
}

/* ─── Step 0: Owner ────────────────────────────────────────────────────────── */
function StepOwner({ data, onChange }) {
  return (
    <div className="ob-fields">
      <div className="ob-field-group">
        <label className="ob-label">Full Name <span className="ob-req">*</span></label>
        <input
          className="ob-input"
          value={data.name}
          onChange={e => onChange({ name: e.target.value })}
          placeholder="Your full name"
        />
      </div>
      <div className="ob-field-group">
        <label className="ob-label">Phone Number <span className="ob-req">*</span></label>
        <input
          className="ob-input"
          value={data.phone}
          onChange={e => onChange({ phone: e.target.value })}
          placeholder="+91 98765 43210"
        />
      </div>
    </div>
  );
}

/* ─── Step 1: Pets Setup ──────────────────────────────────────────────────── */
function StepPetsSetup({ data, onChange }) {
  const count = data.petCount || 1;

  function setPetCount(n) {
    const pets = Array.from({ length: n }, (_, i) => data.pets[i] || { name: '' });
    onChange({ petCount: n, pets });
  }

  function updatePetField(i, key, val) {
    const pets = [...data.pets];
    pets[i] = { ...pets[i], [key]: val };
    onChange({ pets });
  }

  return (
    <div className="ob-fields">
      <div className="ob-field-group">
        <label className="ob-label">How many pets would you like to register?</label>
        <div className="ob-count-row">
          {[1, 2, 3, 4, 5, 6].map(n => (
            <button
              key={n}
              type="button"
              onClick={() => setPetCount(n)}
              className={`ob-count-btn ${count === n ? 'active' : ''}`}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      <div className="ob-field-group">
        <label className="ob-label">Would you like to book services along with onboarding?</label>
        <p className="ob-hint">Enter each pet's name and select services</p>
        <div className="ob-pet-table">
          <div className="ob-pet-table-head">
            <span>Pet Name</span>
            <span>Grooming</span>
            <span>Training</span>
            <span>Boarding</span>
          </div>
          {data.pets.slice(0, count).map((pet, i) => (
            <div key={i} className="ob-pet-table-row">
              <input
                className="ob-input ob-input-sm"
                value={pet.name}
                onChange={e => updatePetField(i, 'name', e.target.value)}
                placeholder={`Pet ${i + 1} name`}
              />
              {['wants_grooming', 'wants_training', 'wants_boarding'].map(key => (
                <label key={key} className="ob-checkbox-wrap">
                  <input
                    type="checkbox"
                    className="ob-checkbox"
                    checked={!!pet[key]}
                    onChange={e => updatePetField(i, key, e.target.checked)}
                  />
                  <span className="ob-checkbox-box" />
                </label>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── Step 2: Address ─────────────────────────────────────────────────────── */
function StepAddress({ data, onChange }) {
  function setAddr(key, val) {
    onChange({ address: { ...data.address, [key]: val } });
  }
  return (
    <div className="ob-fields">
      <div className="ob-field-group">
        <label className="ob-label">Address Line 1 <span className="ob-req">*</span></label>
        <input className="ob-input" value={data.address.line1} onChange={e => setAddr('line1', e.target.value)} />
      </div>
      <div className="ob-field-group">
        <label className="ob-label">Address Line 2</label>
        <input className="ob-input" value={data.address.line2} onChange={e => setAddr('line2', e.target.value)} />
      </div>
      <div className="ob-grid-2">
        <div className="ob-field-group">
          <label className="ob-label">City <span className="ob-req">*</span></label>
          <input className="ob-input" value={data.address.city} onChange={e => setAddr('city', e.target.value)} />
        </div>
        <div className="ob-field-group">
          <label className="ob-label">State <span className="ob-req">*</span></label>
          <input className="ob-input" value={data.address.state} onChange={e => setAddr('state', e.target.value)} />
        </div>
        <div className="ob-field-group">
          <label className="ob-label">Postal Code <span className="ob-req">*</span></label>
          <input className="ob-input" value={data.address.postal_code} onChange={e => setAddr('postal_code', e.target.value)} />
        </div>
        <div className="ob-field-group">
          <label className="ob-label">Country <span className="ob-req">*</span></label>
          <select className="ob-select" value={data.address.country} onChange={e => setAddr('country', e.target.value)}>
            {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>
      <div className="ob-field-group">
        <label className="ob-label">Email Address <span className="ob-req">*</span></label>
        <input className="ob-input" type="email" value={data.email} onChange={e => onChange({ email: e.target.value })} />
      </div>
      <div className="ob-field-group">
        <label className="ob-label">Identity Proof <span className="ob-req">*</span></label>
        <p className="ob-hint">Driver's License / Passport / Adhaar Card / Other National ID</p>
        <label className="ob-file-drop">
          <input
            type="file"
            accept="image/*,application/pdf"
            style={{ display: 'none' }}
            onChange={e => onChange({ identity_proof_file: e.target.files[0] || null })}
          />
          <div className="ob-file-inner">
            <span className="ob-file-icon">📎</span>
            <span>{data.identity_proof_file ? data.identity_proof_file.name : 'Click to upload file'}</span>
          </div>
        </label>
      </div>
    </div>
  );
}

/* ─── Step 3: Pet Details ─────────────────────────────────────────────────── */
function StepPetDetails({ data, onChange }) {
  const [activeTab, setActiveTab] = useState(0);
  const pets = data.pets.slice(0, data.petCount);

  function updatePet(i, fields) {
    const updated = [...data.pets];
    updated[i] = { ...updated[i], ...fields };
    onChange({ pets: updated });
  }

  const pet = pets[activeTab] || {};

  return (
    <div className="ob-fields">
      <PetTabs pets={pets} activeTab={activeTab} onSelect={setActiveTab} />
      <div className="ob-pet-section-name">{pet.name || `Pet ${activeTab + 1}`}</div>

      <div className="ob-field-group">
        <label className="ob-label">Breed <span className="ob-req">*</span></label>
        <input className="ob-input" value={pet.breed || ''} onChange={e => updatePet(activeTab, { breed: e.target.value })} placeholder="e.g. Golden Retriever" />
      </div>

      <div className="ob-grid-2">
        <div className="ob-field-group">
          <label className="ob-label">Gender <span className="ob-req">*</span></label>
          <div className="ob-radio-row">
            {['Male', 'Female'].map(g => (
              <label key={g} className={`ob-radio-pill ${pet.gender === g ? 'active' : ''}`}>
                <input type="radio" value={g} checked={pet.gender === g} onChange={() => updatePet(activeTab, { gender: g })} style={{ display: 'none' }} />
                {g}
              </label>
            ))}
          </div>
        </div>
        <div className="ob-field-group">
          <label className="ob-label">Weight (kgs)</label>
          <input className="ob-input" type="number" min="0" max="200" value={pet.weight_kg || ''} onChange={e => updatePet(activeTab, { weight_kg: e.target.value ? Number(e.target.value) : null })} placeholder="0" />
        </div>
      </div>

      <div className="ob-field-group">
        <label className="ob-label">Size <span className="ob-req">*</span></label>
        <div className="ob-radio-row">
          {['Small', 'Medium', 'Large'].map(s => (
            <label key={s} className={`ob-radio-pill ${pet.size === s ? 'active' : ''}`}>
              <input type="radio" value={s} checked={pet.size === s} onChange={() => updatePet(activeTab, { size: s })} style={{ display: 'none' }} />
              {s}
            </label>
          ))}
        </div>
      </div>

      <div className="ob-field-group">
        <label className="ob-label">Coat <span className="ob-req">*</span></label>
        <div className="ob-radio-row">
          {['Short', 'Medium', 'Long'].map(c => (
            <label key={c} className={`ob-radio-pill ${pet.coat === c ? 'active' : ''}`}>
              <input type="radio" value={c} checked={pet.coat === c} onChange={() => updatePet(activeTab, { coat: c })} style={{ display: 'none' }} />
              {c}
            </label>
          ))}
        </div>
      </div>

      <div className="ob-field-group">
        <label className="ob-label">Birthday <span className="ob-req">*</span></label>
        <div className="ob-radio-row" style={{ marginBottom: 10 }}>
          {['date', 'age'].map(m => (
            <label key={m} className={`ob-radio-pill ${(pet.birthday_mode || 'date') === m ? 'active' : ''}`}>
              <input type="radio" checked={(pet.birthday_mode || 'date') === m} onChange={() => updatePet(activeTab, { birthday_mode: m })} style={{ display: 'none' }} />
              {m === 'date' ? 'Enter Date' : 'Enter Age'}
            </label>
          ))}
        </div>
        {(pet.birthday_mode || 'date') === 'date' ? (
          <input className="ob-input" type="date" value={pet.birthday || ''} onChange={e => updatePet(activeTab, { birthday: e.target.value || null, age: null })} />
        ) : (
          <input className="ob-input" type="number" min="0" max="30" value={pet.age || ''} onChange={e => updatePet(activeTab, { age: e.target.value ? Number(e.target.value) : null, birthday: null })} placeholder="Age in years" />
        )}
      </div>

      <div className="ob-field-group">
        <label className="ob-label">Behaviour <span className="ob-req">*</span></label>
        <div className="ob-checkbox-grid">
          {BEHAVIOURS.map(b => {
            const checked = (pet.behaviours || []).includes(b);
            return (
              <label key={b} className={`ob-behaviour-chip ${checked ? 'active' : ''}`}>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => {
                    const next = checked
                      ? (pet.behaviours || []).filter(x => x !== b)
                      : [...(pet.behaviours || []), b];
                    updatePet(activeTab, { behaviours: next });
                  }}
                  style={{ display: 'none' }}
                />
                {b}
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ─── Step 4: Meals ───────────────────────────────────────────────────────── */
function StepMeals({ data, onChange }) {
  const [activeTab, setActiveTab] = useState(0);
  const pets = data.pets.slice(0, data.petCount);

  function updatePet(i, fields) {
    const updated = [...data.pets];
    updated[i] = { ...updated[i], ...fields };
    onChange({ pets: updated });
  }

  function updateMeal(petIdx, mealIdx, fields) {
    const pet = data.pets[petIdx] || {};
    const meals = [...(pet.meals || [{}, {}, {}, {}])];
    while (meals.length < 4) meals.push({});
    meals[mealIdx] = { ...meals[mealIdx], ...fields };
    updatePet(petIdx, { meals });
  }

  const pet = pets[activeTab] || {};
  const meals = pet.meals && pet.meals.length >= 4 ? pet.meals : [{}, {}, {}, {}];

  const mealRows = [
    { label: 'Meal 1', req: true },
    { label: 'Meal 2', req: true },
    { label: 'Meal 3', req: false },
    { label: 'Meal 4', req: false },
  ];

  return (
    <div className="ob-fields">
      <PetTabs pets={pets} activeTab={activeTab} onSelect={setActiveTab} />
      <p className="ob-hint" style={{ marginBottom: 20 }}>Please share {pet.name || 'your pet'}'s meal schedule</p>

      <div className="ob-meal-table">
        <div className="ob-meal-head">
          <span></span>
          <span>Time</span>
          <span>Diet</span>
          <span>Quantity</span>
        </div>
        {mealRows.map(({ label, req }, mIdx) => (
          <div key={mIdx} className="ob-meal-row">
            <span className="ob-meal-label">{label}{!req && <em> (opt)</em>}</span>
            <select
              className="ob-select ob-select-sm"
              value={meals[mIdx]?.time || ''}
              onChange={e => updateMeal(activeTab, mIdx, { time: e.target.value })}
            >
              <option value="">Select</option>
              {MEAL_TIMES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
            <select
              className="ob-select ob-select-sm"
              value={meals[mIdx]?.diet || ''}
              onChange={e => updateMeal(activeTab, mIdx, { diet: e.target.value })}
            >
              <option value="">Select</option>
              {DIET_OPTIONS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            <input
              className="ob-input ob-input-sm"
              value={meals[mIdx]?.quantity || ''}
              onChange={e => updateMeal(activeTab, mIdx, { quantity: e.target.value })}
              placeholder="e.g. 1 cup"
            />
          </div>
        ))}
      </div>

      <div className="ob-field-group" style={{ marginTop: 24 }}>
        <label className="ob-label">Dietary Preference</label>
        <div className="ob-radio-row">
          {['Non-vegetarian', 'Vegetarian', 'Eggetarian'].map(d => (
            <label key={d} className={`ob-radio-pill ${pet.dietary_preference === d ? 'active' : ''}`}>
              <input type="radio" checked={pet.dietary_preference === d} onChange={() => updatePet(activeTab, { dietary_preference: d })} style={{ display: 'none' }} />
              {d}
            </label>
          ))}
        </div>
      </div>

      <div className="ob-field-group">
        <label className="ob-label">Any Allergies? <span className="ob-req">*</span></label>
        <p className="ob-hint">Enter 'NA' if none</p>
        <textarea className="ob-textarea" value={pet.allergies || ''} onChange={e => updatePet(activeTab, { allergies: e.target.value })} rows={3} />
      </div>
    </div>
  );
}

/* ─── Step 5: Vaccination ─────────────────────────────────────────────────── */
function StepVaccination({ data, onChange }) {
  const [activeTab, setActiveTab] = useState(0);
  const pets = data.pets.slice(0, data.petCount);

  function updateVax(i, fields) {
    const updated = [...data.pets];
    updated[i] = { ...updated[i], vaccination: { ...(updated[i].vaccination || {}), ...fields } };
    onChange({ pets: updated });
  }

  const pet = pets[activeTab] || {};
  const vax = pet.vaccination || {};

  const yesNo = (label, field) => (
    <div className="ob-field-group">
      <label className="ob-label">{label}</label>
      <div className="ob-radio-row">
        {[{ val: true, lbl: 'Yes' }, { val: false, lbl: 'No' }].map(({ val, lbl }) => (
          <label key={lbl} className={`ob-radio-pill ${vax[field] === val ? 'active' : ''}`}>
            <input type="radio" checked={vax[field] === val} onChange={() => updateVax(activeTab, { [field]: val })} style={{ display: 'none' }} />
            {lbl}
          </label>
        ))}
      </div>
    </div>
  );

  return (
    <div className="ob-fields">
      <PetTabs pets={pets} activeTab={activeTab} onSelect={setActiveTab} />
      {yesNo(`Is ${pet.name || 'pet'} Neutered / Spayed?`, 'is_neutered_spayed')}

      <div className="ob-field-group">
        <label className="ob-label">Is {pet.name || 'pet'} Vaccinated?</label>
        <div className="ob-radio-row">
          {[{ val: true, lbl: 'Vaccinated' }, { val: false, lbl: 'Not vaccinated' }].map(({ val, lbl }) => (
            <label key={lbl} className={`ob-radio-pill ${vax.is_vaccinated === val ? 'active' : ''}`}>
              <input type="radio" checked={vax.is_vaccinated === val} onChange={() => updateVax(activeTab, { is_vaccinated: val })} style={{ display: 'none' }} />
              {lbl}
            </label>
          ))}
        </div>
      </div>

      {yesNo(`Is ${pet.name || 'pet'}'s Tick Prevention completed?`, 'tick_prevention')}

      <div className="ob-field-group">
        <label className="ob-label">Last Deworming Date</label>
        <input className="ob-input" type="date" value={vax.last_deworming_date || ''} onChange={e => updateVax(activeTab, { last_deworming_date: e.target.value || null })} />
      </div>
    </div>
  );
}

/* ─── Step 6: Medical ─────────────────────────────────────────────────────── */
function StepMedical({ data, onChange }) {
  const [activeTab, setActiveTab] = useState(0);
  const pets = data.pets.slice(0, data.petCount);

  function updateMed(i, fields) {
    const updated = [...data.pets];
    updated[i] = { ...updated[i], medical: { ...(updated[i].medical || {}), ...fields } };
    onChange({ pets: updated });
  }

  const pet = pets[activeTab] || {};
  const med = pet.medical || {};

  return (
    <div className="ob-fields">
      <PetTabs pets={pets} activeTab={activeTab} onSelect={setActiveTab} />

      <div className="ob-field-group">
        <label className="ob-label">Does {pet.name || 'pet'} have ongoing medication?</label>
        <div className="ob-radio-row">
          {[{ val: true, lbl: 'Yes' }, { val: false, lbl: 'No' }].map(({ val, lbl }) => (
            <label key={lbl} className={`ob-radio-pill ${med.ongoing_medication === val ? 'active' : ''}`}>
              <input type="radio" checked={med.ongoing_medication === val} onChange={() => updateMed(activeTab, { ongoing_medication: val })} style={{ display: 'none' }} />
              {lbl}
            </label>
          ))}
        </div>
      </div>

      <div className="ob-field-group">
        <label className="ob-label">Major Illness History <span className="ob-req">*</span></label>
        <textarea className="ob-textarea" value={med.illness_history || ''} onChange={e => updateMed(activeTab, { illness_history: e.target.value })} rows={3} placeholder="Describe or enter NA" />
      </div>

      <div className="ob-section-divider">
        <span>Vet / Clinic Details</span>
      </div>
      <div className="ob-grid-2">
        <div className="ob-field-group">
          <label className="ob-label">Name <span className="ob-req">*</span></label>
          <input className="ob-input" value={med.vet_name || ''} onChange={e => updateMed(activeTab, { vet_name: e.target.value })} placeholder="Dr. Smith" />
        </div>
        <div className="ob-field-group">
          <label className="ob-label">Phone <span className="ob-req">*</span></label>
          <input className="ob-input" value={med.vet_phone || ''} onChange={e => updateMed(activeTab, { vet_phone: e.target.value })} placeholder="+91 98765 43210" />
        </div>
      </div>

      <div className="ob-section-divider">
        <span>Local Guardian</span>
      </div>
      <div className="ob-grid-2">
        <div className="ob-field-group">
          <label className="ob-label">Name <span className="ob-req">*</span></label>
          <input className="ob-input" value={med.guardian_name || ''} onChange={e => updateMed(activeTab, { guardian_name: e.target.value })} placeholder="Guardian name" />
        </div>
        <div className="ob-field-group">
          <label className="ob-label">Phone <span className="ob-req">*</span></label>
          <input className="ob-input" value={med.guardian_phone || ''} onChange={e => updateMed(activeTab, { guardian_phone: e.target.value })} placeholder="+91 98765 43210" />
        </div>
      </div>
    </div>
  );
}

/* ─── Step 7: Services ────────────────────────────────────────────────────── */
function StepServices({ data, onChange }) {
  const [activeTab, setActiveTab] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [draft, setDraft] = useState({ start_date: '', end_date: '', boarding_type: 'Overnight' });
  const pets = data.pets.slice(0, data.petCount);

  function updatePet(i, fields) {
    const updated = [...data.pets];
    updated[i] = { ...updated[i], ...fields };
    onChange({ pets: updated });
  }

  const pet = pets[activeTab] || {};
  const bookings = pet.boarding_bookings || [];

  function addBoarding() {
    if (!draft.start_date || !draft.end_date) { message.warning('Select check-in and check-out dates'); return; }
    updatePet(activeTab, { boarding_bookings: [...bookings, { ...draft }] });
    setDraft({ start_date: '', end_date: '', boarding_type: 'Overnight' });
    setShowModal(false);
  }

  return (
    <div className="ob-fields">
      <PetTabs pets={pets} activeTab={activeTab} onSelect={setActiveTab} />
      <div className="ob-pet-section-name">{pet.name || `Pet ${activeTab + 1}`}</div>

      {bookings.map((b, bIdx) => (
        <div key={bIdx} className="ob-booking-card">
          <div>
            <p className="ob-booking-title">Boarding</p>
            <p className="ob-booking-meta">{b.start_date} → {b.end_date} · {b.boarding_type}</p>
          </div>
          <button
            type="button"
            className="ob-booking-remove"
            onClick={() => updatePet(activeTab, { boarding_bookings: bookings.filter((_, i) => i !== bIdx) })}
          >
            ✕
          </button>
        </div>
      ))}

      <button type="button" className="ob-add-service-btn" onClick={() => setShowModal(true)}>
        <span className="ob-add-service-icon">+</span> Add Boarding
      </button>
      <p className="ob-hint" style={{ marginTop: 6 }}>Choose services to book alongside onboarding</p>

      <div className="ob-field-group" style={{ marginTop: 24 }}>
        <label className="ob-label">Add-on Services</label>
        <div className="ob-checkbox-grid">
          {ADD_ONS.map(addon => {
            const checked = (pet.add_on_services || []).includes(addon);
            return (
              <label key={addon} className={`ob-behaviour-chip ${checked ? 'active' : ''}`}>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => {
                    const next = checked
                      ? (pet.add_on_services || []).filter(x => x !== addon)
                      : [...(pet.add_on_services || []), addon];
                    updatePet(activeTab, { add_on_services: next });
                  }}
                  style={{ display: 'none' }}
                />
                {addon}
              </label>
            );
          })}
        </div>
      </div>

      {showModal && (
        <div className="ob-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="ob-modal" onClick={e => e.stopPropagation()}>
            <div className="ob-modal-header">
              <h3>Add Boarding</h3>
              <button type="button" className="ob-modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <div className="ob-field-group">
              <label className="ob-label">Check-in Date <span className="ob-req">*</span></label>
              <input className="ob-input" type="date" value={draft.start_date} onChange={e => setDraft(d => ({ ...d, start_date: e.target.value }))} />
            </div>
            <div className="ob-field-group">
              <label className="ob-label">Check-out Date <span className="ob-req">*</span></label>
              <input className="ob-input" type="date" value={draft.end_date} onChange={e => setDraft(d => ({ ...d, end_date: e.target.value }))} />
            </div>
            <div className="ob-field-group">
              <label className="ob-label">Boarding Type <span className="ob-req">*</span></label>
              <div className="ob-radio-row">
                {['Overnight', 'Day'].map(t => (
                  <label key={t} className={`ob-radio-pill ${draft.boarding_type === t ? 'active' : ''}`} style={{ flex: 1, justifyContent: 'center' }}>
                    <input type="radio" checked={draft.boarding_type === t} onChange={() => setDraft(d => ({ ...d, boarding_type: t }))} style={{ display: 'none' }} />
                    {t}
                  </label>
                ))}
              </div>
            </div>
            <button type="button" className="ob-next-btn" style={{ width: '100%', marginTop: 8 }} onClick={addBoarding}>
              Add Booking
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Step 8: Review ──────────────────────────────────────────────────────── */
function StepReview({ data }) {
  const pets = data.pets.slice(0, data.petCount);
  return (
    <div className="ob-fields">
      <div className="ob-review-card">
        <p className="ob-review-section">Owner</p>
        <p className="ob-review-name">{data.name || '—'}</p>
        <p className="ob-review-meta">{data.phone}</p>
        <p className="ob-review-meta">
          {[data.address?.line1, data.address?.city, data.address?.state, data.address?.postal_code].filter(Boolean).join(', ')}
        </p>
        {data.email && <p className="ob-review-meta">{data.email}</p>}
      </div>
      {pets.map((pet, i) => (
        <div key={i} className="ob-review-card">
          <p className="ob-review-section">Pet {i + 1}</p>
          <p className="ob-review-name">{pet.name || '—'}</p>
          <p className="ob-review-meta">
            {[pet.breed, pet.gender, pet.size, pet.coat ? `${pet.coat} coat` : ''].filter(Boolean).join(' · ')}
          </p>
          {(pet.behaviours || []).length > 0 && (
            <p className="ob-review-meta" style={{ fontStyle: 'italic', color: '#9ca3af' }}>
              {pet.behaviours.slice(0, 3).join(', ')}{pet.behaviours.length > 3 ? ` +${pet.behaviours.length - 3}` : ''}
            </p>
          )}
          {(pet.boarding_bookings || []).length > 0 && (
            <p className="ob-review-meta" style={{ color: '#f59e0b', fontWeight: 600 }}>
              🗓 {pet.boarding_bookings.length} boarding booking(s)
            </p>
          )}
        </div>
      ))}
      <div className="ob-review-note">
        Everything look good? Hit <strong>Submit</strong> to complete your onboarding.
      </div>
    </div>
  );
}

/* ─── Main Wizard ─────────────────────────────────────────────────────────── */
export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [animating, setAnimating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '', phone: '', email: '',
    address: { line1: '', line2: '', city: '', state: '', postal_code: '', country: 'India' },
    identity_proof_file: null,
    petCount: 1,
    pets: [{ name: '', wants_grooming: false, wants_training: false, wants_boarding: false }],
  });

  function update(fields) {
    setFormData(d => ({ ...d, ...fields }));
  }

  function goTo(next) {
    setAnimating(true);
    setTimeout(() => {
      setStep(next);
      setAnimating(false);
    }, 180);
  }

  const steps = [
    <StepOwner key={0} data={formData} onChange={update} />,
    <StepPetsSetup key={1} data={formData} onChange={update} />,
    <StepAddress key={2} data={formData} onChange={update} />,
    <StepPetDetails key={3} data={formData} onChange={update} />,
    <StepMeals key={4} data={formData} onChange={update} />,
    <StepVaccination key={5} data={formData} onChange={update} />,
    <StepMedical key={6} data={formData} onChange={update} />,
    <StepServices key={7} data={formData} onChange={update} />,
    <StepReview key={8} data={formData} />,
  ];

  async function handleSubmit() {
    setSubmitting(true);
    try {
      let identity_proof_url = '';
      if (formData.identity_proof_file) {
        const fd = new FormData();
        fd.append('file', formData.identity_proof_file);
        const uploadRes = await api.postForm('/api/onboarding/identity-proof', fd);
        identity_proof_url = uploadRes.identity_proof_url || '';
      }
      const payload = {
        phone: formData.phone,
        address: formData.address,
        identity_proof_url,
        pets: formData.pets.slice(0, formData.petCount).map(pet => ({
          name: pet.name, breed: pet.breed || '', gender: pet.gender || '',
          weight_kg: pet.weight_kg || null, size: pet.size || '', coat: pet.coat || '',
          birthday: pet.birthday || null, age: pet.age || null,
          behaviours: pet.behaviours || [],
          meals: (pet.meals || []).filter(m => m.time || m.diet || m.quantity),
          dietary_preference: pet.dietary_preference || '',
          allergies: pet.allergies || '',
          vaccination: pet.vaccination || {},
          medical: pet.medical || {},
          boarding_bookings: (pet.boarding_bookings || []).map(b => ({
            start_date: b.start_date, end_date: b.end_date, boarding_type: b.boarding_type,
            add_on_services: pet.add_on_services || [],
          })),
        })),
      };
      await api.post('/api/onboarding', payload);
      message.success('Onboarding complete! Welcome to Cutz to Cuddlez.');
      router.push('/main');
    } catch (err) {
      message.error(err.message || 'Submission failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <style suppressHydrationWarning>{`
        .ob-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 32px 16px;
        }

        .ob-card {
          width: 90%;
          background: white;
          border-radius: 24px;
          box-shadow: 0 4px 48px rgba(120, 80, 20, 0.09), 0 1px 4px rgba(0,0,0,0.04);
          overflow: hidden;
        }

        /* ── Stepper ── */
        .ob-stepper { padding: 28px 36px 0; }
        .ob-stepper-track {
          display: flex;
          align-items: center;
          margin-bottom: 16px;
        }
        .ob-step-node { display: flex; align-items: center; flex: 1; }
        .ob-step-node:last-child { flex: 0; }
        .ob-step-dot {
          width: 28px; height: 28px; border-radius: 50%;
          border: 2px solid #e7e5e4;
          background: white;
          display: flex; align-items: center; justify-content: center;
          font-size: 11px; font-weight: 700; color: #a8a29e;
          flex-shrink: 0;
          transition: all 0.25s ease;
        }
        .ob-step-node.done .ob-step-dot {
          background: #f59e0b; border-color: #f59e0b; color: white;
        }
        .ob-step-node.active .ob-step-dot {
          background: white; border-color: #f59e0b; color: #f59e0b;
          box-shadow: 0 0 0 4px #fef3c7;
        }
        .ob-step-line {
          flex: 1; height: 2px; background: #e7e5e4;
          margin: 0 4px;
          transition: background 0.3s ease;
        }
        .ob-step-line.filled { background: #f59e0b; }

        .ob-progress-bar {
          height: 3px; background: #f3f4f6; border-radius: 99px;
          margin-bottom: 28px; overflow: hidden;
        }
        .ob-progress-fill {
          height: 100%; background: linear-gradient(90deg, #f59e0b, #fbbf24);
          border-radius: 99px;
          transition: width 0.4s cubic-bezier(.4,0,.2,1);
        }

        /* ── Step Header ── */
        .ob-step-header {
          padding: 0 36px 24px;
          border-bottom: 1px solid #f3f4f6;
          margin-bottom: 0;
        }
        .ob-step-eyebrow {
          font-size: 11px; font-weight: 700; letter-spacing: 0.1em;
          text-transform: uppercase; color: #d97706; margin-bottom: 4px;
        }
        .ob-step-title {
          font-family: 'Cormorant Garamond', serif;
          font-size: 30px; font-weight: 600;
          color: #1c1917; margin: 0 0 2px; line-height: 1.2;
        }
        .ob-step-subtitle { font-size: 13px; color: #a8a29e; margin: 0; }

        /* ── Body ── */
        .ob-body {
          padding: 28px 36px;
          transition: opacity 0.18s ease, transform 0.18s ease;
        }
        .ob-body.animating { opacity: 0; transform: translateY(6px); }

        /* ── Fields ── */
        .ob-fields { display: flex; flex-direction: column; gap: 20px; }
        .ob-field-group { display: flex; flex-direction: column; gap: 6px; }
        .ob-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .ob-label { font-size: 13px; font-weight: 600; color: #44403c; letter-spacing: 0.01em; }
        .ob-req { color: #f59e0b; }
        .ob-hint { font-size: 12px; color: #a8a29e; margin: 0; }

        .ob-input {
          height: 44px; border: 1.5px solid #e7e5e4; border-radius: 10px;
          padding: 0 14px; font-size: 14px; font-family: 'DM Sans', sans-serif;
          color: #1c1917; background: #fafaf9; outline: none; width: 100%;
          transition: border-color 0.15s, box-shadow 0.15s;
        }
        .ob-input:focus {
          border-color: #f59e0b;
          box-shadow: 0 0 0 3px #fef3c7;
          background: white;
        }
        .ob-input::placeholder { color: #c4c0bb; }
        .ob-input-sm { height: 38px; font-size: 13px; }

        .ob-select {
          height: 44px; border: 1.5px solid #e7e5e4; border-radius: 10px;
          padding: 0 14px; font-size: 14px; font-family: 'DM Sans', sans-serif;
          color: #1c1917; background: #fafaf9; outline: none; width: 100%;
          appearance: none;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath d='M2 4l4 4 4-4' stroke='%23a8a29e' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 14px center;
          cursor: pointer;
          transition: border-color 0.15s;
        }
        .ob-select:focus { border-color: #f59e0b; box-shadow: 0 0 0 3px #fef3c7; }
        .ob-select-sm { height: 38px; font-size: 13px; }

        .ob-textarea {
          border: 1.5px solid #e7e5e4; border-radius: 10px;
          padding: 12px 14px; font-size: 14px; font-family: 'DM Sans', sans-serif;
          color: #1c1917; background: #fafaf9; outline: none; width: 100%;
          resize: vertical; transition: border-color 0.15s;
        }
        .ob-textarea:focus { border-color: #f59e0b; box-shadow: 0 0 0 3px #fef3c7; }

        /* ── Count Buttons ── */
        .ob-count-row { display: flex; gap: 8px; }
        .ob-count-btn {
          width: 44px; height: 44px; border-radius: 10px;
          border: 1.5px solid #e7e5e4; background: white;
          font-size: 15px; font-weight: 700; color: #78716c;
          cursor: pointer; font-family: 'DM Sans', sans-serif;
          transition: all 0.15s;
        }
        .ob-count-btn:hover { border-color: #f59e0b; color: #f59e0b; }
        .ob-count-btn.active {
          background: #f59e0b; border-color: #f59e0b;
          color: white; box-shadow: 0 2px 8px rgba(245,158,11,0.35);
        }

        /* ── Radio Pills ── */
        .ob-radio-row { display: flex; gap: 8px; flex-wrap: wrap; }
        .ob-radio-pill {
          padding: 8px 18px; border-radius: 10px;
          border: 1.5px solid #e7e5e4; background: white;
          font-size: 13px; font-weight: 600; color: #78716c;
          cursor: pointer; transition: all 0.15s;
          user-select: none;
        }
        .ob-radio-pill:hover { border-color: #f59e0b; color: #f59e0b; }
        .ob-radio-pill.active {
          background: #fef3c7; border-color: #f59e0b; color: #b45309;
        }

        /* ── Behaviour Chips ── */
        .ob-checkbox-grid {
          display: flex; flex-wrap: wrap; gap: 8px;
        }
        .ob-behaviour-chip {
          padding: 6px 14px; border-radius: 99px;
          border: 1.5px solid #e7e5e4; background: white;
          font-size: 12px; font-weight: 500; color: #78716c;
          cursor: pointer; transition: all 0.15s; user-select: none;
        }
        .ob-behaviour-chip:hover { border-color: #f59e0b; }
        .ob-behaviour-chip.active {
          background: #fef3c7; border-color: #f59e0b; color: #92400e; font-weight: 600;
        }

        /* ── Checkbox custom ── */
        .ob-checkbox-wrap { display: flex; align-items: center; justify-content: center; cursor: pointer; }
        .ob-checkbox { display: none; }
        .ob-checkbox-box {
          width: 20px; height: 20px; border-radius: 6px;
          border: 1.5px solid #e7e5e4; background: white;
          display: flex; align-items: center; justify-content: center;
          transition: all 0.15s;
        }
        .ob-checkbox:checked + .ob-checkbox-box {
          background: #f59e0b; border-color: #f59e0b;
        }
        .ob-checkbox:checked + .ob-checkbox-box::after {
          content: '✓'; color: white; font-size: 11px; font-weight: 700;
        }

        /* ── Pet Table ── */
        .ob-pet-table { display: flex; flex-direction: column; gap: 10px; }
        .ob-pet-table-head {
          display: grid; grid-template-columns: 1fr 90px 90px 90px;
          font-size: 12px; font-weight: 700; color: #a8a29e;
          letter-spacing: 0.05em; text-transform: uppercase;
          padding: 0 4px;
        }
        .ob-pet-table-row {
          display: grid; grid-template-columns: 1fr 90px 90px 90px;
          align-items: center; gap: 4px;
          padding: 6px 4px;
          border-radius: 10px; transition: background 0.1s;
        }
        .ob-pet-table-row:hover { background: #fafaf9; }

        /* ── Pet Tabs ── */
        .ob-pet-tabs { display: flex; gap: 6px; margin-bottom: 20px; flex-wrap: wrap; }
        .ob-pet-tab {
          padding: 6px 16px; border-radius: 8px; border: 1.5px solid #e7e5e4;
          background: white; font-size: 13px; font-weight: 600;
          color: #78716c; cursor: pointer; font-family: 'DM Sans', sans-serif;
          transition: all 0.15s;
        }
        .ob-pet-tab.active {
          background: #f59e0b; border-color: #f59e0b; color: white;
          box-shadow: 0 2px 8px rgba(245,158,11,0.3);
        }
        .ob-pet-section-name {
          font-family: 'Cormorant Garamond', serif;
          font-size: 20px; font-weight: 600; color: #1c1917;
          margin-bottom: 4px;
        }

        /* ── Meal Table ── */
        .ob-meal-table { display: flex; flex-direction: column; gap: 10px; }
        .ob-meal-head {
          display: grid; grid-template-columns: 80px 1fr 1fr 1fr;
          font-size: 11px; font-weight: 700; color: #a8a29e;
          letter-spacing: 0.05em; text-transform: uppercase; padding: 0 4px;
        }
        .ob-meal-row {
          display: grid; grid-template-columns: 80px 1fr 1fr 1fr;
          gap: 8px; align-items: center;
          padding: 4px;
          border-radius: 10px; transition: background 0.1s;
        }
        .ob-meal-row:hover { background: #fafaf9; }
        .ob-meal-label { font-size: 12px; font-weight: 600; color: #78716c; }
        .ob-meal-label em { font-style: normal; color: #c4c0bb; }

        /* ── Section Divider ── */
        .ob-section-divider {
          display: flex; align-items: center; gap: 12px;
          margin: 4px 0;
        }
        .ob-section-divider::before, .ob-section-divider::after {
          content: ''; flex: 1; height: 1px; background: #f3f4f6;
        }
        .ob-section-divider span {
          font-size: 11px; font-weight: 700; color: #a8a29e;
          text-transform: uppercase; letter-spacing: 0.08em;
          white-space: nowrap;
        }

        /* ── File Upload ── */
        .ob-file-drop {
          display: flex; border: 1.5px dashed #e7e5e4; border-radius: 10px;
          padding: 16px; cursor: pointer; transition: border-color 0.15s;
          background: #fafaf9;
        }
        .ob-file-drop:hover { border-color: #f59e0b; background: #fffbeb; }
        .ob-file-inner { display: flex; align-items: center; gap: 10px; font-size: 13px; color: #78716c; }
        .ob-file-icon { font-size: 18px; }

        /* ── Booking Card ── */
        .ob-booking-card {
          display: flex; justify-content: space-between; align-items: center;
          border: 1px solid #f3f4f6; border-radius: 12px; padding: 14px 16px;
          background: #fafaf9; margin-bottom: 8px;
        }
        .ob-booking-title { font-weight: 700; color: #1c1917; margin: 0 0 2px; font-size: 14px; }
        .ob-booking-meta { font-size: 12px; color: #78716c; margin: 0; }
        .ob-booking-remove {
          background: none; border: none; color: #d1d5db; font-size: 14px;
          cursor: pointer; padding: 4px 8px; border-radius: 6px;
          transition: color 0.15s, background 0.15s;
        }
        .ob-booking-remove:hover { color: #ef4444; background: #fef2f2; }

        .ob-add-service-btn {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 10px 20px; border-radius: 10px;
          border: 1.5px solid #e7e5e4; background: white;
          font-size: 13px; font-weight: 700; color: #57534e;
          cursor: pointer; font-family: 'DM Sans', sans-serif;
          transition: all 0.15s;
        }
        .ob-add-service-btn:hover { border-color: #f59e0b; color: #f59e0b; }
        .ob-add-service-icon {
          width: 20px; height: 20px; border-radius: 6px;
          background: #fef3c7; color: #d97706;
          display: flex; align-items: center; justify-content: center;
          font-size: 14px; font-weight: 700; line-height: 1;
        }

        /* ── Modal ── */
        .ob-modal-overlay {
          position: fixed; inset: 0; background: rgba(0,0,0,0.35);
          display: flex; align-items: center; justify-content: center;
          z-index: 1000; backdrop-filter: blur(2px);
        }
        .ob-modal {
          background: white; border-radius: 20px; padding: 32px;
          width: 440px; max-width: 90vw;
          box-shadow: 0 20px 60px rgba(0,0,0,0.15);
          display: flex; flex-direction: column; gap: 16px;
        }
        .ob-modal-header {
          display: flex; justify-content: space-between; align-items: center;
        }
        .ob-modal-header h3 {
          font-family: 'Cormorant Garamond', serif;
          font-size: 22px; font-weight: 600; color: #1c1917; margin: 0;
        }
        .ob-modal-close {
          background: #f9fafb; border: none; border-radius: 8px;
          width: 32px; height: 32px; cursor: pointer; font-size: 14px;
          color: #6b7280; transition: background 0.15s;
        }
        .ob-modal-close:hover { background: #f3f4f6; }

        /* ── Review ── */
        .ob-review-card {
          border: 1px solid #f3f4f6; border-radius: 14px; padding: 18px 20px;
          background: #fafaf9; display: flex; flex-direction: column; gap: 3px;
        }
        .ob-review-section {
          font-size: 10px; font-weight: 700; text-transform: uppercase;
          letter-spacing: 0.1em; color: #f59e0b; margin: 0;
        }
        .ob-review-name { font-size: 16px; font-weight: 700; color: #1c1917; margin: 0; }
        .ob-review-meta { font-size: 13px; color: #78716c; margin: 0; }
        .ob-review-note {
          font-size: 13px; color: #a8a29e; text-align: center;
          padding: 16px; border: 1.5px dashed #e7e5e4; border-radius: 12px;
        }

        /* ── Navigation ── */
        .ob-nav {
          display: flex; justify-content: space-between; align-items: center;
          padding: 20px 36px 28px;
          border-top: 1px solid #f3f4f6;
        }
        .ob-prev-btn {
          height: 44px; padding: 0 24px; border-radius: 10px;
          border: 1.5px solid #e7e5e4; background: white;
          font-size: 14px; font-weight: 600; color: #78716c;
          cursor: pointer; font-family: 'DM Sans', sans-serif;
          transition: all 0.15s;
        }
        .ob-prev-btn:hover:not(:disabled) { border-color: #d6d3d1; color: #57534e; }
        .ob-prev-btn:disabled { opacity: 0.35; cursor: not-allowed; }
        .ob-next-btn {
          height: 44px; padding: 0 28px; border-radius: 10px;
          border: none; background: #f59e0b;
          font-size: 14px; font-weight: 700; color: white;
          cursor: pointer; font-family: 'DM Sans', sans-serif;
          box-shadow: 0 4px 14px rgba(245,158,11,0.35);
          transition: all 0.15s; display: flex; align-items: center; gap: 8px;
        }
        .ob-next-btn:hover:not(:disabled) { background: #d97706; box-shadow: 0 6px 20px rgba(245,158,11,0.4); transform: translateY(-1px); }
        .ob-next-btn:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }
        .ob-next-arrow { font-size: 16px; transition: transform 0.15s; }
        .ob-next-btn:hover:not(:disabled) .ob-next-arrow { transform: translateX(3px); }
      `}</style>

      <div className="ob-page">
        <div className="ob-card">
          <Stepper current={step} />

          <div className="ob-step-header">
            <p className="ob-step-eyebrow">Step {step + 1} of {TOTAL_STEPS}</p>
            <h2 className="ob-step-title">{STEP_META[step].label}</h2>
            <p className="ob-step-subtitle">{STEP_META[step].subtitle}</p>
          </div>

          <div className={`ob-body ${animating ? 'animating' : ''}`}>
            {steps[step]}
          </div>

          <div className="ob-nav">
            <button
              type="button"
              className="ob-prev-btn"
              disabled={step === 0}
              onClick={() => goTo(step - 1)}
            >
              ← Back
            </button>

            {step < TOTAL_STEPS - 1 ? (
              <button
                type="button"
                className="ob-next-btn"
                onClick={() => goTo(step + 1)}
              >
                Continue <span className="ob-next-arrow">→</span>
              </button>
            ) : (
              <button
                type="button"
                className="ob-next-btn"
                onClick={handleSubmit}
                disabled={submitting}
              >
                {submitting ? 'Submitting…' : 'Submit'}
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
