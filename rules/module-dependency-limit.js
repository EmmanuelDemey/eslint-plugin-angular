/**
 * limit the number of module dependencies
 *
 * The number of dependencies of an AngularJS module declaration (`angular.module('name', [...])`) should be limited.
 * It may be used to enforce architectural decisions when a module grows.
 * The dependencies can be a literal array or a variable initialized with a literal array.
 * Variables which are reassigned are ignored, as their final value cannot be known statically.
 *
 * ### Options
 *
 * - The maximum number of module dependencies. (Default: 10)
 *
 * @version 5.2.0
 * @category bestPractice
 * @sinceAngularVersion 1.x
 */
'use strict';

var utils = require('./utils/utils');

module.exports = {
    meta: {
        docs: {
            url: 'https://github.com/Gillespie59/eslint-plugin-angular/blob/master/docs/rules/module-dependency-limit.md'
        },
        schema: [{
            type: 'integer',
            minimum: 0
        }]
    },
    create: function(context) {
        var limit = context.options[0] === undefined ? 10 : context.options[0];

        function findVariable(scope, name) {
            for (var current = scope; current; current = current.upper) {
                var variable = current.set.get(name);
                if (variable) {
                    return variable;
                }
            }
        }

        function resolveDependencies(node, deps) {
            if (!utils.isIdentifierType(deps)) {
                return deps;
            }
            var variable = findVariable(context.sourceCode.getScope(node), deps.name);
            if (!variable || variable.defs.length !== 1) {
                return;
            }
            var writes = variable.references.filter(function(reference) {
                return reference.isWrite();
            });
            var def = variable.defs[0].node;
            if (writes.length !== 1 || def.type !== 'VariableDeclarator' || !def.init) {
                return;
            }
            return def.init;
        }

        return {
            CallExpression: function(node) {
                if (!utils.isAngularModuleDeclaration(node)) {
                    return;
                }
                var deps = resolveDependencies(node, node.arguments[1]);
                if (!utils.isArrayType(deps) || deps.elements.length <= limit) {
                    return;
                }
                context.report(node.arguments[1], 'Too many module dependencies ({{count}}). Maximum allowed is {{limit}}.', {
                    count: deps.elements.length,
                    limit: limit
                });
            }
        };
    }
};
