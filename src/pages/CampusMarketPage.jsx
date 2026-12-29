import React from 'react';
import {useApp} from '../lib/store.jsx';
import {StudentStudio} from '../studio/StudentStudio.jsx';

export function CampusMarketPage() {
  return <StudentStudio workspace={useApp()} />;
}
