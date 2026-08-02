/* eslint-disable */
// @ts-ignore
import * as API from './types';

export function displayActionEnum(field: API.ActionEnum) {
  return { on: 'on', off: 'off' }[field];
}
