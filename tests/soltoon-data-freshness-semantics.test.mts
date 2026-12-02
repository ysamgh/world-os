import assert from 'node:assert/strict';
import testRunner from 'node:test';
import { dataFreshness } from '../src/services/data-freshness.ts';

testRunner('Live News video panel does not inherit RSS article-feed freshness', () => {
  assert.equal(dataFreshness.hasPanelFreshnessSources('live-news'), false);
  assert.deepEqual(dataFreshness.getSourcesForPanel('live-news'), []);
  assert.equal(dataFreshness.getPanelFreshness('live-news'), null);
});

testRunner('RSS health remains available to explicitly mapped risk hard-gates', () => {
  assert.equal(dataFreshness.hasPanelFreshnessSources('strategic-risk'), true);
  assert.equal(dataFreshness.hasPanelFreshnessSources('cii'), true);
});
