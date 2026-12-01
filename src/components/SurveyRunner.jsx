import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Languages,
  Clock,
  ListChecks,
  ShieldCheck,
  RotateCcw,
} from 'lucide-react';
import { OUTCOMES } from '../utils/constants';
import { triggerBrowserCallback } from '../services/callbackService';
import OutcomeModal from './OutcomeModal';
import DevDebugPanel from './DevDebugPanel';
import {
  getDraftResponse,
  saveDraftResponse,
  saveSubmittedResponse,
  clearDraftResponse,
} from '../services/surveyResponseStorage';

const TYPE_LABELS = {
  single: 'Single choice',
  multiple: 'Multiple choice',
  matrix: 'Matrix grid',
  open: 'Open-ended response',
  numeric: 'Numeric input',
  rating: 'Rating scale',
  dropdown: 'Dropdown selection',
};

const buildInitialAnswers = (definition, draft) => {
  const base = {};
  definition.questions.forEach((q) => {
    if (q.type === 'multiple') base[q.id] = [];
    else if (q.type === 'matrix') base[q.id] = {};
    else if (q.type === 'rating') base[q.id] = Math.round((q.min + q.max) / 2);
    else base[q.id] = '';
  });
  return { ...base, ...(draft?.answers || {}) };
};

const isAnswered = (question, value) => {
  if (!question.required) return true;
  switch (question.type) {
    case 'multiple':
      return Array.isArray(value) && value.length > 0;
    case 'matrix':
      return (
        Boolean(value) &&
        typeof value === 'object' &&
        (question.rows || []).every((r) => Boolean(value[r.id]))
      );
    case 'open':
      return typeof value === 'string' && value.trim().length > 0;
    case 'numeric':
      return value !== '' && value !== null && value !== undefined && !Number.isNaN(Number(value));
    case 'rating':
      return typeof value === 'number' && !Number.isNaN(value);
    default:
      return value !== null && value !== undefined && String(value).trim() !== '';
  }
};

export default function SurveyRunner({ survey, definition, context, devApiUrl, onBack }) {
  const draft = useMemo(
    () => getDraftResponse(definition.id, context?.uid),
    [definition.id, context?.uid]
  );

  const [phase, setPhase] = useState('welcome');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState(() => buildInitialAnswers(definition, draft));
  const [error, setError] = useState(null);
  const [submission, setSubmission] = useState(null);
  const [selectedOutcome, setSelectedOutcome] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);

  const questions = definition.questions;
  const total = questions.length;
  const current = questions[currentIndex];
  const isLast = currentIndex === total - 1;
  const hasUid = Boolean(context?.hasValidUid);
  const openEndedCount = questions.filter((q) => q.type === 'open').length;
  const progress = phase === 'complete' ? 100 : Math.round((currentIndex / total) * 100);

  const persistDraft = (nextAnswers, nextIndex) => {
    saveDraftResponse({
      surveyId: definition.id,
      uid: context?.uid,
      answers: nextAnswers,
      currentIndex: nextIndex,
      expectedLanguage: definition.expectedLanguage,
    });
  };

  const updateAnswer = (value) => {
    const next = { ...answers, [current.id]: value };
    setAnswers(next);
    setError(null);
    persistDraft(next, currentIndex);
  };

  const toggleMultiple = (optionValue) => {
    const existing = Array.isArray(answers[current.id]) ? answers[current.id] : [];
    const next = existing.includes(optionValue)
      ? existing.filter((v) => v !== optionValue)
      : [...existing, optionValue];
    updateAnswer(next);
  };

  const startSurvey = () => {
    const resumeIndex =
      draft && Number.isInteger(draft.currentIndex) && draft.currentIndex < total
        ? draft.currentIndex
        : 0;
    setCurrentIndex(resumeIndex);
    setPhase('questions');
    setError(null);
    window.scrollTo(0, 0);
  };

  const handleNext = () => {
    if (!isAnswered(current, answers[current.id])) {
      setError('This question is required. Please answer it before continuing.');
      return;
    }
    const nextIndex = Math.min(currentIndex + 1, total - 1);
    persistDraft(answers, nextIndex);
    setCurrentIndex(nextIndex);
    setError(null);
    window.scrollTo(0, 0);
  };

  const handleBack = () => {
    if (currentIndex === 0) {
      setPhase('welcome');
    } else {
      setCurrentIndex(currentIndex - 1);
    }
    setError(null);
    window.scrollTo(0, 0);
  };

  const handleSubmit = () => {
    if (!isAnswered(current, answers[current.id])) {
      setError('This question is required. Please answer it before submitting.');
      return;
    }
    const missingIndex = questions.findIndex((q) => !isAnswered(q, answers[q.id]));
    if (missingIndex !== -1) {
      setCurrentIndex(missingIndex);
      setError('Please complete the required question before submitting.');
      return;
    }
    const record = saveSubmittedResponse({
      surveyId: definition.id,
      surveyTitle: definition.title,
      uid: context?.uid,
      answers,
      expectedLanguage: definition.expectedLanguage,
    });
    setSubmission(record);
    setPhase('complete');
    setError(null);
    window.scrollTo(0, 0);
  };

  const handleSelectOutcome = (outcome) => {
    setError(null);
    if (!hasUid) {
      setError(
        'Missing Respondent UID: outcome callbacks require an incoming respondent identifier (e.g. ?uid=... or ?resp=...). Add one to the survey URL to test callbacks.'
      );
      return;
    }
    setSelectedOutcome(outcome);
    setIsModalOpen(true);
  };

  const handleConfirmCallback = () => {
    if (!selectedOutcome || !context?.uid) return;
    setIsNavigating(true);
    try {
      triggerBrowserCallback({
        outcome: selectedOutcome,
        uid: context.uid,
        devApiUrl,
        extraParams: { surveyId: context?.surveyId },
      });
    } catch (err) {
      setIsNavigating(false);
      setError(err.message);
    }
  };

  const handleRestart = () => {
    clearDraftResponse(definition.id, context?.uid);
    setAnswers(buildInitialAnswers(definition, null));
    setCurrentIndex(0);
    setSubmission(null);
    setSelectedOutcome(null);
    setIsModalOpen(false);
    setPhase('welcome');
    setError(null);
    window.scrollTo(0, 0);
  };

  const [comboboxOpenId, setComboboxOpenId] = useState(null);

  const renderQuestionInput = (question) => {
    if (question.renderMode === 'qualtrics_hidden') {
      const isMultiple = question.type === 'multiple';
      const selected = Array.isArray(answers[question.id]) ? answers[question.id] : [];
      return (
        <ul
          role={isMultiple ? undefined : 'radiogroup'}
          aria-labelledby={`${question.id}-text`}
          className="ChoiceStructure"
          style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 10 }}
        >
          {question.options.map((opt, i) => {
            const optionId = `QR~${question.id}~${i + 1}`;
            const checked = isMultiple ? selected.includes(opt.value) : answers[question.id] === opt.value;
            return (
              <li key={opt.value} className="Selection" style={{ position: 'relative' }}>
                <input
                  id={optionId}
                  type={isMultiple ? 'checkbox' : 'radio'}
                  name={isMultiple ? optionId : `QR~${question.id}`}
                  value={isMultiple ? 'Selected' : opt.value}
                  checked={checked}
                  onChange={() => (isMultiple ? toggleMultiple(opt.value) : updateAnswer(opt.value))}
                  style={{
                    position: 'absolute',
                    opacity: 0,
                    width: 0,
                    height: 0,
                    margin: 0,
                    padding: 0,
                    pointerEvents: 'none',
                  }}
                />
                {/* Empty Qualtrics JFE icon label placed before text label */}
                <label
                  htmlFor={optionId}
                  className={isMultiple ? 'q-checkbox' : 'q-radio'}
                  aria-hidden="true"
                  style={{ display: 'none' }}
                />
                <label
                  htmlFor={optionId}
                  className={isMultiple ? 'MultipleAnswer' : 'SingleAnswer'}
                  style={{
                    display: 'block',
                    padding: '14px 18px',
                    borderRadius: 6,
                    background: checked ? '#0073b7' : '#f2f2f2',
                    color: checked ? '#ffffff' : '#1e293b',
                    fontWeight: checked ? 600 : 400,
                    fontSize: 15,
                    cursor: 'pointer',
                    transition: 'background 0.12s ease, color 0.12s ease',
                    userSelect: 'none',
                  }}
                >
                  {opt.label}
                </label>
              </li>
            );
          })}
        </ul>
      );
    }

    if (question.renderMode === 'qualtrics_matrix') {
      const rowAnswers = answers[question.id] && typeof answers[question.id] === 'object' ? answers[question.id] : {};
      const cols = question.columns || [];
      const rows = question.rows || [];
      return (
        <div style={{ overflowX: 'auto' }}>
          <table className="ChoiceStructure" style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left', padding: '10px 8px', width: '28%' }} />
                {cols.map((col) => (
                  <th
                    key={col.value}
                    style={{
                      textAlign: 'center',
                      padding: '10px 6px',
                      fontWeight: 500,
                      color: '#334155',
                      verticalAlign: 'bottom',
                      fontSize: 12.5,
                    }}
                  >
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rIdx) => {
                const selectedVal = rowAnswers[row.id];
                return (
                  <tr
                    key={row.id}
                    className="ChoiceRow"
                    style={{ background: rIdx % 2 === 1 ? '#f1f5f9' : '#ffffff' }}
                  >
                    <th
                      scope="row"
                      style={{
                        textAlign: 'left',
                        padding: '12px 10px',
                        fontWeight: 400,
                        color: '#1e293b',
                      }}
                    >
                      <span className="statement">{row.label}</span>
                    </th>
                    {cols.map((col) => {
                      const cellId = `QR~${question.id}~${row.id}~${col.value}`;
                      const checked = selectedVal === col.value;
                      return (
                        <td key={col.value} style={{ textAlign: 'center', padding: '10px 6px', position: 'relative' }}>
                          <input
                            id={cellId}
                            type="radio"
                            name={`QR~${question.id}~${row.id}`}
                            value={col.value}
                            checked={checked}
                            onChange={() => updateAnswer({ ...rowAnswers, [row.id]: col.value })}
                            style={{
                              position: 'absolute',
                              opacity: 0,
                              width: 0,
                              height: 0,
                              margin: 0,
                              padding: 0,
                              pointerEvents: 'none',
                            }}
                          />
                          <label
                            htmlFor={cellId}
                            className="q-radio"
                            title={col.label}
                            style={{
                              display: 'inline-block',
                              width: 18,
                              height: 18,
                              borderRadius: '50%',
                              border: checked ? '5px solid #0073b7' : '2px solid #0073b7',
                              background: '#ffffff',
                              cursor: 'pointer',
                              boxSizing: 'border-box',
                            }}
                          />
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      );
    }

    if (question.renderMode === 'aria_radiogroup') {
      return (
        <div
          role="radiogroup"
          aria-labelledby={`${question.id}-text`}
          style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
        >
          {question.options.map((opt) => {
            const checked = answers[question.id] === opt.value;
            return (
              <div
                key={opt.value}
                role="radio"
                aria-checked={checked ? 'true' : 'false'}
                aria-label={opt.label}
                tabIndex={0}
                onClick={() => updateAnswer(opt.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    updateAnswer(opt.value);
                  }
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '13px 16px',
                  borderRadius: 8,
                  background: checked ? '#0073b7' : '#f2f2f2',
                  color: checked ? '#ffffff' : '#1e293b',
                  fontSize: 14.5,
                  fontWeight: checked ? 600 : 400,
                  cursor: 'pointer',
                }}
              >
                <span>{opt.label}</span>
              </div>
            );
          })}
        </div>
      );
    }

    if (question.renderMode === 'aria_combobox') {
      const isOpen = comboboxOpenId === question.id;
      const currentOpt = question.options.find((o) => o.value === answers[question.id]);
      return (
        <div style={{ position: 'relative', maxWidth: 360 }}>
          <div
            role="combobox"
            aria-expanded={isOpen ? 'true' : 'false'}
            aria-labelledby={`${question.id}-text`}
            tabIndex={0}
            onClick={() => setComboboxOpenId(isOpen ? null : question.id)}
            style={{
              padding: '11px 14px',
              borderRadius: 8,
              border: '1px solid #cbd5e1',
              background: '#ffffff',
              fontSize: 14,
              color: currentOpt ? '#1e293b' : '#94a3b8',
              cursor: 'pointer',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span>{currentOpt ? currentOpt.label : 'Select an option...'}</span>
            <span style={{ fontSize: 11, color: '#64748b' }}>{isOpen ? '▲' : '▼'}</span>
            {/* Keep selected option reflected in DOM for ARIA combobox extraction even when collapsed */}
            {!isOpen && currentOpt && (
              <span role="option" aria-selected="true" style={{ display: 'none' }}>
                {currentOpt.label}
              </span>
            )}
          </div>
          {isOpen && (
            <div
              role="listbox"
              style={{
                marginTop: 4,
                border: '1px solid #cbd5e1',
                borderRadius: 8,
                background: '#ffffff',
                boxShadow: '0 8px 20px rgba(0,0,0,0.08)',
                overflow: 'hidden',
              }}
            >
              {question.options.map((opt) => {
                const selected = answers[question.id] === opt.value;
                return (
                  <div
                    key={opt.value}
                    role="option"
                    aria-selected={selected ? 'true' : 'false'}
                    onClick={() => {
                      updateAnswer(opt.value);
                      setComboboxOpenId(null);
                    }}
                    style={{
                      padding: '10px 14px',
                      fontSize: 14,
                      cursor: 'pointer',
                      background: selected ? '#e0f2fe' : '#ffffff',
                      color: selected ? '#0369a1' : '#334155',
                      fontWeight: selected ? 600 : 400,
                    }}
                  >
                    {opt.label}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      );
    }

    switch (question.type) {
      case 'single':
        return (
          <div role="radiogroup" aria-labelledby={`${question.id}-text`} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {question.options.map((opt, i) => {
              const optionId = `${question.id}-opt-${i}`;
              const checked = answers[question.id] === opt.value;
              return (
                <label
                  key={opt.value}
                  htmlFor={optionId}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '11px 14px',
                    borderRadius: 8,
                    background: checked ? '#f0fdfa' : '#f8fafc',
                    border: checked ? '1px solid #2e9fa5' : '1px solid #e2e8f0',
                    cursor: 'pointer',
                    fontSize: 14,
                    color: '#334155',
                  }}
                >
                  <input
                    id={optionId}
                    type="radio"
                    name={question.id}
                    value={opt.value}
                    data-question-id={question.id}
                    checked={checked}
                    onChange={() => updateAnswer(opt.value)}
                  />
                  <span>{opt.label}</span>
                </label>
              );
            })}
          </div>
        );

      case 'multiple': {
        const selected = Array.isArray(answers[question.id]) ? answers[question.id] : [];
        return (
          <div role="group" aria-labelledby={`${question.id}-text`} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {question.options.map((opt, i) => {
              const optionId = `${question.id}-opt-${i}`;
              const checked = selected.includes(opt.value);
              return (
                <label
                  key={opt.value}
                  htmlFor={optionId}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '11px 14px',
                    borderRadius: 8,
                    background: checked ? '#f0fdfa' : '#f8fafc',
                    border: checked ? '1px solid #2e9fa5' : '1px solid #e2e8f0',
                    cursor: 'pointer',
                    fontSize: 14,
                    color: '#334155',
                  }}
                >
                  <input
                    id={optionId}
                    type="checkbox"
                    name={question.id}
                    value={opt.value}
                    data-question-id={question.id}
                    checked={checked}
                    onChange={() => toggleMultiple(opt.value)}
                  />
                  <span>{opt.label}</span>
                </label>
              );
            })}
          </div>
        );
      }

      case 'open':
        return (
          <div>
            <textarea
              id={`${question.id}-input`}
              name={question.id}
              data-question-id={question.id}
              rows={question.rows || 4}
              placeholder={question.placeholder || 'Type your answer here...'}
              value={answers[question.id] || ''}
              onChange={(e) => updateAnswer(e.target.value)}
              aria-labelledby={`${question.id}-text`}
              style={{
                width: '100%',
                padding: '12px 14px',
                borderRadius: 8,
                border: '1px solid #cbd5e1',
                fontSize: 14,
                color: '#334155',
                lineHeight: 1.5,
                resize: 'vertical',
              }}
            />
            <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4, textAlign: 'right' }}>
              {(answers[question.id] || '').length} characters
            </div>
          </div>
        );

      case 'numeric':
        return (
          <input
            id={`${question.id}-input`}
            name={question.id}
            data-question-id={question.id}
            type="number"
            inputMode="numeric"
            min={question.min}
            max={question.max}
            step={question.step || 1}
            placeholder={question.placeholder || 'Enter a number'}
            value={answers[question.id] ?? ''}
            onChange={(e) => updateAnswer(e.target.value)}
            aria-labelledby={`${question.id}-text`}
            style={{
              width: '100%',
              maxWidth: 260,
              padding: '11px 14px',
              borderRadius: 8,
              border: '1px solid #cbd5e1',
              fontSize: 14,
              color: '#334155',
            }}
          />
        );

      case 'rating': {
        const value = typeof answers[question.id] === 'number' ? answers[question.id] : question.min;
        return (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <input
                id={`${question.id}-input`}
                name={question.id}
                data-question-id={question.id}
                type="range"
                min={question.min}
                max={question.max}
                step={1}
                value={value}
                onChange={(e) => updateAnswer(Number(e.target.value))}
                aria-labelledby={`${question.id}-text`}
                style={{ flex: 1, accentColor: '#2e9fa5', cursor: 'pointer' }}
              />
              <span style={{
                minWidth: 46,
                textAlign: 'center',
                fontFamily: 'monospace',
                fontWeight: 800,
                fontSize: 15,
                color: '#0f766e',
                background: '#f0fdfa',
                border: '1px solid #99f6e4',
                borderRadius: 6,
                padding: '5px 8px',
              }}>
                {value}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#94a3b8', marginTop: 6 }}>
              <span>{question.minLabel || question.min}</span>
              <span>{question.maxLabel || question.max}</span>
            </div>
          </div>
        );
      }

      case 'dropdown':
        return (
          <select
            id={`${question.id}-input`}
            name={question.id}
            data-question-id={question.id}
            value={answers[question.id] || ''}
            onChange={(e) => updateAnswer(e.target.value)}
            aria-labelledby={`${question.id}-text`}
            style={{
              width: '100%',
              maxWidth: 360,
              padding: '11px 14px',
              borderRadius: 8,
              border: '1px solid #cbd5e1',
              fontSize: 14,
              color: '#334155',
              background: '#ffffff',
            }}
          >
            <option value="">Select an option…</option>
            {question.options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        );

      default:
        return null;
    }
  };

  // ── Welcome page ──
  if (phase === 'welcome') {
    return (
      <div
        style={{ maxWidth: 780, margin: '0 auto', padding: '24px 20px 80px' }}
        data-survey-id={definition.id}
        data-expected-language={definition.expectedLanguage}
        data-respondent-uid={context?.uid || ''}
      >
        <button
          onClick={onBack}
          style={{
            display: 'flex', alignItems: 'center', gap: 6, background: 'transparent',
            border: 'none', color: '#64748b', fontSize: 13, fontWeight: 600,
            cursor: 'pointer', padding: 0, marginBottom: 16,
          }}
        >
          <ArrowLeft size={15} />
          <span>Back to Mock Provider Dashboard</span>
        </button>

        <div style={{
          background: '#ffffff', borderRadius: 12, border: '1px solid #e2e8f0',
          boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', overflow: 'hidden',
        }}>
          <div style={{ background: 'linear-gradient(135deg, #0d3535 0%, #1e5e5e 100%)', color: '#ffffff', padding: '28px 30px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
              <span style={{
                background: 'rgba(255,255,255,0.15)', padding: '2px 8px', borderRadius: 4,
                fontSize: 11, fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase',
              }}>
                {definition.category || 'CAWI Research'}
              </span>
              <span style={{ fontSize: 12, opacity: 0.85, display: 'flex', alignItems: 'center', gap: 4 }}>
                <Clock size={13} /> {definition.estimatedLoi} min
              </span>
            </div>
            <h1 style={{ margin: '0 0 8px', fontSize: 23, fontWeight: 800, letterSpacing: '-0.3px' }}>
              {definition.title}
            </h1>
            <p style={{ margin: 0, fontSize: 14, opacity: 0.9, lineHeight: 1.55, maxWidth: 640 }}>
              {definition.description}
            </p>
          </div>

          <div style={{ padding: '24px 30px' }}>
            <div style={{
              display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: 12, marginBottom: 22,
            }}>
              <MetaCard label="Questions" value={total} icon={<ListChecks size={14} />} />
              <MetaCard label="Open-ended" value={openEndedCount} icon={<ListChecks size={14} />} />
              <MetaCard
                label="Expected language"
                value={definition.expectedLanguageLabel || definition.expectedLanguage}
                icon={<Languages size={14} />}
              />
            </div>

            <div style={{
              padding: '12px 16px', borderRadius: 8, marginBottom: 22, fontSize: 12.5,
              background: hasUid ? '#f0fdfa' : '#fef2f2',
              border: hasUid ? '1px solid #ccfbf1' : '1px solid #fecaca',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              flexWrap: 'wrap', gap: 10,
            }}>
              <div>
                <span style={{ color: '#64748b', fontWeight: 600 }}>Respondent UID: </span>
                <strong style={{ fontFamily: 'monospace', color: hasUid ? '#0f766e' : '#dc2626' }}>
                  {context?.uid || 'Not provided'}
                </strong>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, color: hasUid ? '#065f46' : '#991b1b' }}>
                <ShieldCheck size={15} />
                {hasUid ? 'Session ready for callback' : 'Callbacks need a UID'}
              </div>
            </div>

            <p style={{ margin: '0 0 18px', fontSize: 13, color: '#64748b', lineHeight: 1.5 }}>
              This survey presents one question at a time. Your answers are saved to this respondent session as you progress.
              You may answer in any language — responses are not translated or corrected.
            </p>

            <button
              onClick={startSurvey}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                padding: '11px 24px', borderRadius: 8, border: 'none',
                background: '#0d3535', color: '#ffffff', fontSize: 14, fontWeight: 700,
                cursor: 'pointer', boxShadow: '0 2px 4px rgba(13,53,53,0.2)',
              }}
            >
              <span>{draft && Object.keys(draft.answers || {}).length > 0 ? 'Resume Survey' : 'Start Survey'}</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Completion page ──
  if (phase === 'complete') {
    return (
      <div
        style={{ maxWidth: 780, margin: '0 auto', padding: '24px 20px 80px' }}
        data-survey-id={definition.id}
        data-expected-language={definition.expectedLanguage}
        data-respondent-uid={context?.uid || ''}
      >
        <button
          onClick={onBack}
          style={{
            display: 'flex', alignItems: 'center', gap: 6, background: 'transparent',
            border: 'none', color: '#64748b', fontSize: 13, fontWeight: 600,
            cursor: 'pointer', padding: 0, marginBottom: 16,
          }}
        >
          <ArrowLeft size={15} />
          <span>Back to Mock Provider Dashboard</span>
        </button>

        <div style={{
          background: '#ffffff', borderRadius: 12, border: '1px solid #e2e8f0',
          boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', padding: '28px 30px', marginBottom: 20,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
            <CheckCircle2 size={34} color="#10b981" />
            <div>
              <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#0d3535' }}>
                Thank you — your response has been submitted
              </h1>
              <div style={{ fontSize: 13, color: '#64748b' }}>
                {definition.title}
              </div>
            </div>
          </div>

          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: 12, margin: '18px 0',
          }}>
            <MetaCard label="Response ID" value={submission?.responseId || '—'} mono />
            <MetaCard label="Respondent UID" value={context?.uid || 'Not provided'} mono />
            <MetaCard label="Answers recorded" value={submission?.answerCount ?? 0} />
            <MetaCard
              label="Expected language"
              value={definition.expectedLanguageLabel || definition.expectedLanguage}
              icon={<Languages size={14} />}
            />
          </div>

          {error && (
            <div style={{
              padding: '10px 14px', borderRadius: 8, background: '#fef2f2',
              border: '1px solid #fecaca', color: '#dc2626', fontSize: 12.5,
              marginBottom: 16, display: 'flex', gap: 8, alignItems: 'flex-start',
            }}>
              <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
              <div>{error}</div>
            </div>
          )}

          <div style={{
            background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10,
            padding: '18px 20px',
          }}>
            <div style={{ marginBottom: 12 }}>
              <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: '#0d3535' }}>
                Simulate Survey Disposition &amp; Trigger Callback
              </h3>
              <div style={{ fontSize: 12.5, color: '#64748b', marginTop: 2 }}>
                Select the outcome to navigate the browser to LynkSample Dev for real callback handling.
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10 }}>
              {OUTCOMES.slice(0, 4).map((outcome) => (
                <button
                  key={outcome.key}
                  onClick={() => handleSelectOutcome(outcome)}
                  disabled={isNavigating}
                  style={{
                    padding: '12px 14px', borderRadius: 8,
                    border: `1.5px solid ${outcome.borderColor}`,
                    background: outcome.bgColor, color: '#0f172a', textAlign: 'left',
                    cursor: isNavigating ? 'not-allowed' : 'pointer',
                    display: 'flex', flexDirection: 'column', gap: 3,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontWeight: 800, fontSize: 13.5, color: outcome.color }}>
                      {outcome.label}
                    </span>
                    <ArrowRight size={14} color={outcome.color} />
                  </div>
                  <div style={{ fontSize: 11, color: '#64748b', lineHeight: 1.35 }}>
                    {outcome.description}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 18, flexWrap: 'wrap' }}>
            <button
              onClick={onBack}
              style={{
                padding: '9px 16px', borderRadius: 8, border: '1px solid #cbd5e1',
                background: '#ffffff', color: '#334155', fontSize: 13, fontWeight: 600, cursor: 'pointer',
              }}
            >
              Back to Dashboard
            </button>
            <button
              onClick={handleRestart}
              style={{
                display: 'flex', alignItems: 'center', gap: 6, padding: '9px 16px',
                borderRadius: 8, border: '1px solid #2e9fa5', background: '#f0fdfa',
                color: '#0f766e', fontSize: 13, fontWeight: 700, cursor: 'pointer',
              }}
            >
              <RotateCcw size={14} />
              <span>Retake Survey</span>
            </button>
          </div>
        </div>

        {context && (
          <DevDebugPanel
            surveyId={definition.id}
            context={context}
            devApiUrl={devApiUrl}
            selectedOutcome={selectedOutcome || OUTCOMES[0]}
          />
        )}

        <OutcomeModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          outcome={selectedOutcome}
          uid={context?.uid}
          devApiUrl={devApiUrl}
          extraParams={{ surveyId: context?.surveyId }}
          onConfirm={handleConfirmCallback}
          isNavigating={isNavigating}
        />
      </div>
    );
  }

  // ── Question page ──
  return (
    <div
      style={{ maxWidth: 780, margin: '0 auto', padding: '24px 20px 80px' }}
      data-survey-id={definition.id}
      data-expected-language={definition.expectedLanguage}
      data-respondent-uid={context?.uid || ''}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, gap: 12, flexWrap: 'wrap' }}>
        <button
          onClick={onBack}
          style={{
            display: 'flex', alignItems: 'center', gap: 6, background: 'transparent',
            border: 'none', color: '#64748b', fontSize: 13, fontWeight: 600, cursor: 'pointer', padding: 0,
          }}
        >
          <ArrowLeft size={15} />
          <span>Exit Survey</span>
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 12, color: '#94a3b8' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <Languages size={13} />
            Expected: {definition.expectedLanguageLabel || definition.expectedLanguage}
          </span>
          <span style={{ fontFamily: 'monospace' }}>
            {definition.id}
          </span>
        </div>
      </div>

      <div style={{ marginBottom: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12, color: '#64748b', marginBottom: 6, fontWeight: 600 }}>
          <span>Question {currentIndex + 1} of {total}</span>
          <span>{progress}% complete</span>
        </div>
        <div style={{ height: 7, background: '#e2e8f0', borderRadius: 999, overflow: 'hidden' }}>
          <div style={{
            height: '100%',
            width: `${Math.max(progress, 2)}%`,
            background: 'linear-gradient(90deg, #0d9488, #2e9fa5)',
            transition: 'width 0.2s ease',
          }} />
        </div>
      </div>

      <div style={{
        background: '#ffffff', borderRadius: 12, border: '1px solid #e2e8f0',
        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', overflow: 'hidden',
      }}>
        <div style={{ padding: '26px 28px' }}>
          <section
            id={definition.domMode === 'qualtrics' ? current.id : undefined}
            className={definition.domMode === 'qualtrics' ? 'QuestionOuter' : undefined}
            data-question-id={current.id}
            data-question-type={current.type}
            data-question-index={currentIndex}
            aria-labelledby={`${current.id}-text`}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
              <span style={{
                fontSize: 10.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em',
                background: '#f1f5f9', color: '#475569', padding: '2px 8px', borderRadius: 4,
                border: '1px solid #e2e8f0',
              }}>
                {TYPE_LABELS[current.type] || current.type}
              </span>
              {current.renderMode && (
                <span style={{
                  fontSize: 10.5, fontWeight: 700, fontFamily: 'monospace',
                  background: '#eef2ff', color: '#4338ca', padding: '2px 8px', borderRadius: 4,
                  border: '1px solid #c7d2fe',
                }}>
                  {current.renderMode}
                </span>
              )}
              {current.required ? (
                <span style={{ fontSize: 11, fontWeight: 700, color: '#dc2626' }}>* Required</span>
              ) : (
                <span style={{ fontSize: 11, fontWeight: 600, color: '#94a3b8' }}>Optional</span>
              )}
            </div>

            <h2
              id={`${current.id}-text`}
              className={definition.domMode === 'qualtrics' ? 'QuestionText' : undefined}
              data-question-text="true"
              style={{ margin: '0 0 18px', fontSize: 19, fontWeight: 700, color: '#1e293b', lineHeight: 1.4 }}
            >
              {current.text}
            </h2>

            {renderQuestionInput(current)}
          </section>

          {error && (
            <div style={{
              marginTop: 16, padding: '10px 14px', borderRadius: 8,
              background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626',
              fontSize: 12.5, display: 'flex', gap: 8, alignItems: 'flex-start',
            }}>
              <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
              <div>{error}</div>
            </div>
          )}
        </div>

        <div style={{
          padding: '14px 28px', background: '#f8fafc', borderTop: '1px solid #e2e8f0',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10,
        }}>
          <button
            onClick={handleBack}
            style={{
              padding: '9px 16px', borderRadius: 8, border: '1px solid #cbd5e1',
              background: '#ffffff', color: '#475569', fontSize: 13, fontWeight: 600, cursor: 'pointer',
            }}
          >
            Back
          </button>

          {isLast ? (
            <button
              onClick={handleSubmit}
              disabled={isNavigating}
              style={{
                display: 'flex', alignItems: 'center', gap: 8, padding: '9px 22px',
                borderRadius: 8, border: 'none', background: '#0d3535', color: '#ffffff',
                fontSize: 13.5, fontWeight: 700, cursor: 'pointer',
                boxShadow: '0 2px 4px rgba(13,53,53,0.2)',
              }}
            >
              <span>Submit Survey</span>
              <CheckCircle2 size={15} />
            </button>
          ) : (
            <button
              onClick={handleNext}
              style={{
                display: 'flex', alignItems: 'center', gap: 8, padding: '9px 22px',
                borderRadius: 8, border: 'none', background: '#0d3535', color: '#ffffff',
                fontSize: 13.5, fontWeight: 700, cursor: 'pointer',
                boxShadow: '0 2px 4px rgba(13,53,53,0.2)',
              }}
            >
              <span>Next</span>
              <ArrowRight size={15} />
            </button>
          )}
        </div>
      </div>

      <div style={{ fontSize: 11.5, color: '#94a3b8', marginTop: 12, textAlign: 'center' }}>
        Answers are saved automatically to this respondent session. Responses are captured as entered and never auto-corrected.
      </div>
    </div>
  );
}

function MetaCard({ label, value, icon, mono }) {
  return (
    <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: '10px 12px' }}>
      <div style={{ fontSize: 10.5, color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.04em', display: 'flex', alignItems: 'center', gap: 4 }}>
        {icon}
        {label}
      </div>
      <div style={{
        fontSize: mono ? 12 : 14, fontWeight: 700, color: '#0f172a', marginTop: 3,
        fontFamily: mono ? 'monospace' : 'inherit', wordBreak: 'break-all',
      }}>
        {value}
      </div>
    </div>
  );
}
