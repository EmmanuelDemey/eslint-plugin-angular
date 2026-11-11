/**
 * require and specify a consistent function style for components
 *
 * Anonymous or named functions inside AngularJS components.
 * The first parameter sets which type of function is required and can be 'named' or 'anonymous'.
 * The second parameter is an optional list of angular object names.
 *
 * @linkDescription require and specify a consistent function style for components ('named' or 'anonymous')
 * @styleguideReference {johnpapa} `y024` Named vs Anonymous Functions
 * @version 0.1.0
 * @category conventions
 * @sinceAngularVersion 1.x
 */
'use strict';

var utils = require('./utils/utils');

module.exports = {
    meta: {
        docs: {
            url: 'https://github.com/Gillespie59/eslint-plugin-angular/blob/master/docs/rules/function-type.md'
        },
        schema: [{
            enum: [
                'named',
                'anonymous'
            ]
        }, {
            type: 'array',
            items: {
                type: 'string'
            }
        }]
    },
    create: function(context) {
        var angularObjectList = ['animation', 'config', 'constant', 'controller', 'directive', 'factory', 'filter', 'provider', 'service', 'value', 'decorator'];
        var reservedNameList = ['_'];
        var configType = context.options[0] || 'named';
        var messageByConfigType = {
            anonymous: 'Use anonymous functions instead of named function',
            named: 'Use named functions instead of anonymous function'
        };
        var message = messageByConfigType[configType];

        if (context.options[1]) {
            angularObjectList = context.options[1];
        }

        if (context.options[2]) {
            reservedNameList = context.options[2];
        }

        function checkType(arg) {
            return utils.isCallExpression(arg) ||
                (configType === 'named' && (utils.isIdentifierType(arg) || utils.isNamedInlineFunction(arg))) ||
                (configType === 'anonymous' && utils.isFunctionType(arg) && !utils.isNamedInlineFunction(arg));
        }

        function isNonFunctionVariable(arg, node) {
            if (!utils.isIdentifierType(arg)) {
                return false;
            }
            var reference = context.sourceCode.getScope(node).references.find(function(ref) {
                return ref.identifier === arg;
            });
            var variable = reference && reference.resolved;
            if (!variable || variable.defs.length === 0) {
                return false;
            }
            return variable.defs.every(function(def) {
                var init = def.type === 'Variable' && def.node.init;
                return init && !utils.isFunctionType(init) && !utils.isIdentifierType(init);
            });
        }

        return {

            CallExpression: function(node) {
                var callee = node.callee;
                var angularObjectName = callee.property && callee.property.name;
                var firstArgument = node.arguments[1];

                if (utils.isAngularComponent(node) && callee.type === 'MemberExpression' && angularObjectList.indexOf(angularObjectName) >= 0) {
                    if (reservedNameList.indexOf(callee.object.name) !== -1) {
                        return;
                    }

                    if (checkType(firstArgument) || isNonFunctionVariable(firstArgument, node)) {
                        return;
                    }

                    if (utils.isArrayType(firstArgument)) {
                        var last = firstArgument.elements[firstArgument.elements.length - 1];
                        if (checkType(last) || (!utils.isFunctionType(last) && !utils.isIdentifierType(last))) {
                            return;
                        }
                    }

                    context.report(node, message, {});
                }
            }
        };
    }
};
