'use strict';
const fs = require('fs');
const upath = require('upath');
const sh = require('shelljs');

module.exports = function renderAssets() {
    const sourcePath = upath.resolve(upath.dirname(__filename), '../src/assets');
    const destPath = upath.resolve(upath.dirname(__filename), '../dist/.');
    
    sh.cp('-R', sourcePath, destPath)

    // The B.S. → Sayings modal fetches this markdown at runtime, so it has to
    // ship with the site. content/ stays the editable source of truth.
    const sayingsPath = upath.resolve(upath.dirname(__filename), '../content/sayings-to-live-by.md');
    if (sh.test('-e', sayingsPath)) {
        sh.cp(sayingsPath, upath.resolve(destPath, 'assets/sayings-to-live-by.md'));
    }
};
