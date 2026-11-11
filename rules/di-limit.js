/**
 * limit the number of injected dependencies
 *
 * The number of dependencies injected into an AngularJS component (controller, service, factory, directive, filter,
 * animation, provider and its `$get`, `config`, `run`, component controller and angular-mocks `inject`) should be limited.
 * Unlike the built-in `max-params` rule, only functions handled by the AngularJS dependency injection are checked,
 * so a distinct limit can be set for DI functions and for regular functions.
 *
 * ### Options
 *
 * - The maximum number of injected dependencies. (Default: 5)
 *
 * @version 5.2.0
 * @category bestPractice
 * @sinceAngularVersion 1.x
 */
'use strict';

var angularRule = require('./utils/angular-rule');
var utils = require('./utils/utils');

module.exports = {
    meta: {
        docs: {
            url: 'https://github.com/Gillespie59/eslint-plugin-angular/blob/master/docs/rules/di-limit.md'
        },
        schema: [{
            type: 'integer',
            minimum: 0
        }]
    },
    create: angularRule(function(context) {
        var limit = context.options[0] === undefined ? 5 : context.options[0];

        function checkLimit(callee, fn) {
            if (!fn || !fn.params || fn.params.length <= limit) {
                return;
            }
            context.report(fn, 'Too many injected dependencies ({{count}}). Maximum allowed is {{limit}}.', {
                count: fn.params.length,
                limit: limit
            });
        }

        return {
            'angular?animation': checkLimit,
            'angular?component': function(callee) {
                var controller = utils.getComponentController(context, callee.parent);
                if (utils.isArrayType(controller)) {
                    controller = controller.elements[controller.elements.length - 1];
                }
                checkLimit(callee, controller);
            },
            'angular?config': checkLimit,
            'angular?controller': checkLimit,
            'angular?directive': checkLimit,
            'angular?factory': checkLimit,
            'angular?filter': checkLimit,
            'angular?inject': checkLimit,
            'angular?run': checkLimit,
            'angular?service': checkLimit,
            'angular?provider': function(callee, providerFn, $get) {
                checkLimit(null, providerFn);
                checkLimit(null, $get);
            }
        };
    })
};
