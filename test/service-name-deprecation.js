'use strict';

var Linter = require('eslint').Linter;

/**
 * Load a fresh copy of the rule, so its "warn only once" state is reset.
 * @returns {Object}
 */
function loadFreshRule() {
    delete require.cache[require.resolve('../rules/service-name')];
    return require('../rules/service-name');
}

/**
 * @param {Object} rule
 * @param {Array.<*>} options
 */
function lintWith(rule, options) {
    new Linter().verify('app.service("eslintService", function() {});', {
        plugins: {angular: {rules: {'service-name': rule}}},
        rules: {'angular/service-name': [2].concat(options)}
    });
}

describe('service-name deprecation warning', function() {
    it('emits a DeprecationWarning when the old behavior is used', function() {
        using emitWarning = vi.spyOn(process, 'emitWarning').mockImplementation(function() {});

        lintWith(loadFreshRule(), ['eslint']);

        expect(emitWarning).toHaveBeenCalledWith(
            'The rule `angular/service-name` will be split up to different rules in the next version. Please read the docs for more information',
            'DeprecationWarning'
        );
    });

    it('does not emit a warning when the old behavior is disabled', function() {
        using emitWarning = vi.spyOn(process, 'emitWarning').mockImplementation(function() {});

        lintWith(loadFreshRule(), ['eslint', {oldBehavior: false}]);

        expect(emitWarning).not.toHaveBeenCalled();
    });
});
