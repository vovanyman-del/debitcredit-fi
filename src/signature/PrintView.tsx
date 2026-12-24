import { useState } from 'react';
import { useI18n } from '../i18n/context';
import { leafCopy } from './leafCopy';
import PrintDialog from './PrintDialog';

export default function PrintView({kind, phase}:{kind:number; phase:number}) {
  const {locale}=useI18n();
  const [open,show]=useState(false);
  const labels=leafCopy[locale];
  return <>
    <button className="inspect-print" type="button" onClick={()=>show(true)} aria-label={labels.zoom+' · '+labels.names[kind]} title={labels.zoom}>
      <span>
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="7"/><path d="M16 16l5 5M7.5 10.5h6M10.5 7.5v6"/>
        </svg>
      </span>
    </button>
    <PrintDialog kind={kind} phase={phase} open={open} onClose={()=>show(false)}/>
  </>;
}
