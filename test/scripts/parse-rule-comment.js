'use strict';

var parseRuleComment = require('../../scripts/parseRuleComment');

describe('parseRuleComment', function() {
    it('extracts the lead from the first paragraph and the remaining description', function() {
        var comment = parseRuleComment([
            '/**',
            ' * require and specify a prefix',
            ' * for all controller names',
            ' *',
            ' * All your controllers should have a prefix.',
            ' * The second parameter can be a Regexp.',
            ' *',
            ' * @version 0.1.0',
            ' */',
            "'use strict';"
        ].join('\n'));

        expect(comment.lead).toBe('require and specify a prefix for all controller names');
        expect(comment.description).toBe('All your controllers should have a prefix.\nThe second parameter can be a Regexp.');
    });

    it('keeps the whole text as description when there is a single paragraph', function() {
        var comment = parseRuleComment([
            '/*',
            ' * Since AngularJS 1.5, we can use a new API.',
            ' * This new API should be used.',
            ' *',
            ' * @version 0.16.0',
            ' */',
            "'use strict';"
        ].join('\n'));

        expect(comment.lead).toBe('');
        expect(comment.description).toBe('Since AngularJS 1.5, we can use a new API.\nThis new API should be used.');
    });

    it('removes markdown headings from the description', function() {
        var comment = parseRuleComment([
            '/**',
            ' * lead',
            ' *',
            ' * Some text.',
            ' *',
            ' * ### Options',
            ' *',
            ' * - The name of the view model.',
            ' *',
            ' * @version 0.1.0',
            ' */'
        ].join('\n'));

        expect(comment.description).toBe('Some text.\n\n- The name of the view model.');
    });

    it('reads the custom tags of a rule', function() {
        var comment = parseRuleComment([
            '/**',
            ' * lead',
            ' *',
            ' * @linkDescription disallow to assign modules (linked to [module-getter](docs/module-getter.md)',
            ' * @version 0.1.0',
            ' * @category possibleError',
            ' * @sinceAngularVersion 1.x',
            ' * @deprecated use another rule',
            ' */'
        ].join('\n'));

        expect(comment.linkDescription).toBe('disallow to assign modules (linked to [module-getter](docs/module-getter.md)');
        expect(comment.version).toBe('0.1.0');
        expect(comment.category).toBe('possibleError');
        expect(comment.sinceAngularVersion).toBe('1.x');
        expect(comment.deprecated).toBe('use another rule');
    });

    it('parses every styleguide reference', function() {
        var comment = parseRuleComment([
            '/**',
            ' * lead',
            ' *',
            ' * @styleguideReference {johnpapa} `y123` Controller Names',
            ' * @styleguideReference {johnpapa} `y124` Controller Name Suffix',
            ' * @version 0.1.0',
            ' */'
        ].join('\n'));

        expect(comment.styleguideReferences).toEqual([
            {type: 'johnpapa', name: 'y123', description: 'Controller Names'},
            {type: 'johnpapa', name: 'y124', description: 'Controller Name Suffix'}
        ]);
    });

    it('ignores the free text written after a blank line following the tags', function() {
        var comment = parseRuleComment([
            '/**',
            ' * lead',
            ' *',
            ' * @version 0.2.0',
            ' * @category angularWrapper',
            ' *',
            ' * NOTE: this is not part of the category.',
            ' */'
        ].join('\n'));

        expect(comment.category).toBe('angularWrapper');
    });

    it('joins tag values written on several lines', function() {
        var comment = parseRuleComment([
            '/**',
            ' * lead',
            ' *',
            ' * @linkDescription first part',
            ' * second part',
            ' * @version 0.1.0',
            ' */'
        ].join('\n'));

        expect(comment.linkDescription).toBe('first part second part');
    });
});
