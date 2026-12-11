import assert from 'node:assert/strict';
import { test } from 'node:test';

import { fortOutlook } from '../src/ui/fortText';

test('siege preview says what is left and how many such hits break the wall', () => {
  assert.equal(fortOutlook(20, 20, 1), 'Công sự 20 → 19/20 · còn 19 đòn như vậy mới vỡ');
  assert.equal(fortOutlook(13, 25, 6), 'Công sự 13 → 7/25 · còn 2 đòn như vậy mới vỡ');
  assert.equal(fortOutlook(1, 20, 1), 'Công sự 1 → 0/20 · vỡ, quân cận chiến vào chiếm được');
});
