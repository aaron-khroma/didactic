import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
	censorLine,
	clean,
	censor,
	columns,
	findBlocks,
	footer,
	header,
	parseCensored,
	parseJsonc,
	restyle,
	shade,
	syntaxFor,
} from '../skills/challenge/scripts/blocks.mjs';

const ts = syntaxFor('x.ts');

function scratch(name, text) {
	const dir = mkdtempSync(join(tmpdir(), 'didactic-'));
	process.env.DIDACTIC_HOME = dir;
	const file = join(dir, name);
	writeFileSync(file, text);
	return { dir, file, read: () => readFileSync(file, 'utf8') };
}

describe('shade', () => {
	const code = 'var handle = setTimeout(callback, 100)';

	it('keeps spaces and marks brackets and punctuation at low blur', () => {
		assert.equal(shade(code, 'low'), '▒▒▒ ▒▒▒▒▒▒ ░ ▒▒▒▒▒▒▒▒▒▒▓▒▒▒▒▒▒▒▒░ ▒▒▒▓');
	});

	it('keeps spaces and brackets at medium blur', () => {
		assert.equal(shade(code, 'medium'), '▒▒▒ ▒▒▒▒▒▒ ▒ ▒▒▒▒▒▒▒▒▒▒▓▒▒▒▒▒▒▒▒▒ ▒▒▒▓');
	});

	it('keeps only spaces at high blur', () => {
		assert.equal(shade(code, 'high'), '▒▒▒ ▒▒▒▒▒▒ ▒ ▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒ ▒▒▒▒');
	});

	it('hides everything as bars', () => {
		assert.equal(shade(code, 'bars'), '▒'.repeat(code.length));
	});

	it('rejects an unknown blur', () => {
		assert.throws(() => shade(code, 'extreme'), /Unknown blur/);
	});
});

describe('tokens', () => {
	const code = 'const stopProbing = probe(wire, wirePath);';
	const names = ['stopProbing', 'wire'];

	it('leaves whole-word tokens as written in unblur mode, at any blur', () => {
		assert.equal(shade(code, 'high', new Set(), { names, mode: 'unblur' }), '▒▒▒▒▒ stopProbing ▒ ▒▒▒▒▒▒wire▒ ▒▒▒▒▒▒▒▒▒▒');
		assert.equal(shade(code, 'bars', new Set(), { names, mode: 'unblur' }), '▒▒▒▒▒▒stopProbing▒▒▒▒▒▒▒▒▒wire▒▒▒▒▒▒▒▒▒▒▒▒');
	});

	it('crosses tokens out in cross mode, keeping capitals', () => {
		assert.equal(shade(code, 'low', new Set(), { names, mode: 'cross' }), '▒▒▒▒▒ xxxxXxxxxxx ░ ▒▒▒▒▒▓xxxx░ ▒▒▒▒▒▒▒▒▓░');
		assert.equal(shade('my_val2', 'low', new Set(), { names: ['my_val2'], mode: 'cross' }), 'xx_xxxx');
	});

	it('shades tokens like any code in blur and list modes, and lists them in the header', () => {
		assert.equal(shade(code, 'high', new Set(), { names, mode: 'blur' }), shade(code, 'high'));
		assert.equal(shade(code, 'high', new Set(), { names, mode: 'list' }), shade(code, 'high'));
		assert.equal(header({ id: 'A', title: 'T', tests: 'npm test', tokens: names, width: 40 }).at(-1), 'TOKENS: stopProbing, wire');
	});

	it('rejects an unknown mode', () => {
		assert.throws(() => shade(code, 'low', new Set(), { names, mode: 'hidden' }), /Unknown token mode/);
	});

	it('reads censored lines that show tokens, but not plain comments', () => {
		const settings = { syntax: ts, tabWidth: 4 };
		assert.equal(parseCensored('  //▒▒▒▒▒ stopProbing ▒', settings).content, '▒▒▒▒▒ stopProbing ▒');
		assert.equal(parseCensored('  //xxxxXxxxxxx ▒', settings).content, 'xxxxXxxxxxx ▒');
		assert.equal(parseCensored('	// Stop probing the wire', settings), null);
	});
});

describe('text strings', () => {
	it('shows quoted text with a space as written, at any blur', () => {
		const code = "it('adds two numbers', () => {";
		assert.equal(shade(code, 'low'), "▒▒▓'adds two numbers'░ ▓▓ ░░ ▓");
		assert.equal(shade(code, 'bars'), "▒▒▒'adds two numbers'▒▒▒▒▒▒▒▒▒");
	});

	it('shades strings that are names or hold a comment closer', () => {
		assert.equal(shade("get('user_id')", 'high'), '▒'.repeat(14));
		assert.equal(shade("log('a */ b')", 'high'), '▒▒▒▒▒▒ ▒▒ ▒▒▒');
	});

	it('reads censored lines that show strings, but not comments', () => {
		const settings = { syntax: ts, tabWidth: 4 };
		const censored = censorLine("\tit('adds two numbers', () => {", { ...settings, blur: 'low' });
		assert.equal(parseCensored(censored, settings).content, "▒▒▓'adds two numbers'░ ▓▓ ░░ ▓");
		assert.equal(parseCensored(censorLine("\t'Hello world'", { ...settings, blur: 'low' }), settings).content, "'Hello world'");
		assert.equal(parseCensored('\t// "Hello world"', settings), null);
		assert.equal(parseCensored('\t//', settings), null);
	});
});

describe('censorLine', () => {
	it('moves the comment marker into the indentation, so the shading starts where the code did', () => {
		const line = '\t\tconsole.log(greeting_text);';
		assert.equal(censorLine(line, { syntax: ts, blur: 'bars', tabWidth: 4 }), `\t  //${'▒'.repeat(27)}`);
		assert.equal(censorLine(line, { syntax: ts, blur: 'bars', tabWidth: 2 }), `\t//${'▒'.repeat(27)}`);
	});

	it('uses spaces in space-indented code', () => {
		assert.equal(censorLine('    x;', { syntax: ts, blur: 'high', tabWidth: 4 }), '  //▒▒');
	});

	it('shifts the shading at the left edge, where there is no room', () => {
		assert.equal(censorLine('x;', { syntax: ts, blur: 'high', tabWidth: 4 }), '//▒▒');
	});

	it('wraps the line in a block comment in CSS', () => {
		const css = syntaxFor('x.css');
		assert.equal(censorLine('\t\tcolor: red;', { syntax: css, blur: 'low', tabWidth: 4 }), '\t  /*▒▒▒▒▒░ ▒▒▒░*/');
	});

	it('reads censored lines back, including the older style', () => {
		const settings = { syntax: ts, tabWidth: 4 };
		assert.deepEqual(parseCensored('\t  //▒▒ ░', settings), { content: '▒▒ ░', col: 8, useTabs: true });
		assert.deepEqual(parseCensored('\t\t// ▒▒▒', settings), { content: '▒▒▒', col: 8, useTabs: true });
		assert.equal(parseCensored('\t\t// a comment', settings), null);
	});
});

describe('markers', () => {
	it('draws a header and footer exactly as wide as asked', () => {
		const lines = [...header({ id: 'C', title: 'Installing during render', tests: 'npm test', width: 50 }), ...footer({ width: 50 })];
		for (const line of lines.filter((line) => !line.startsWith('TESTS'))) assert.equal([...line].length, 50);
		assert.equal(lines[2], `▌███ [C] Installing during render ${'█'.repeat(15)}▐`);
		assert.equal(lines[4], `▙▄▄▄ START CHALLENGE ${'▄'.repeat(28)}▟`);
		assert.equal(lines[6], `▛▀▀▀ END CHALLENGE ${'▀'.repeat(30)}▜`);
	});

	it('rejects a title too long for the width', () => {
		assert.throws(() => header({ id: 'C', title: 'x'.repeat(40), tests: '', width: 50 }), /keep it to 36/);
	});
});

describe('columns', () => {
	it('stops tabs at multiples of the tab width', () => {
		assert.equal(columns('\t \t', 4), 8);
		assert.equal(columns('  \t', 2), 4);
	});
});

describe('parseJsonc', () => {
	it('ignores comments and trailing commas, but not slashes inside strings', () => {
		assert.deepEqual(parseJsonc('{ // note\n "a": "http://x", /* b */ "c": [1,], }'), { a: 'http://x', c: [1] });
	});
});

describe('blocks in a file', () => {
	const source = [
		'function f(): number {',
		'\t// Add them up.',
		'\tconst total = 1 + 2;',
		'',
		'\treturn total;',
		'}',
		'',
	].join('\n');

	it('censors a range into a block, saves the solution, and finds the block again', () => {
		const { dir, file, read } = scratch('f.ts', source);
		const save = join(dir, 'solution.ts');
		censor(file, { lines: '2-5', id: 'A', title: 'Adding up', tests: 'npm test', save, placeholder: 'return 0;', blur: 'bars', width: '50', tabWidth: '4' });
		assert.equal(readFileSync(save, 'utf8'), '\t// Add them up.\n\tconst total = 1 + 2;\n\n\treturn total;\n');
		const text = read();
		assert.match(text, /\n\t\/\/ Add them up\.\n  \/\/▒{20}\n\n  \/\/▒{13}\n/);
		assert.match(text, /\t\/\/ Placeholder, so the file compiles/);
		const [block] = findBlocks(text.split('\n'));
		assert.equal(block.id, 'A');
		assert.equal(block.title, 'Adding up');
		assert.equal(block.tests, 'npm test');
	});

	it('restyles to a new blur from the solution, and cleans back to the code and comments', () => {
		const { dir, file, read } = scratch('f.ts', source);
		const save = join(dir, 'solution.ts');
		censor(file, { lines: '2-5', id: 'A', title: 'Adding up', tests: 'npm test', save, blur: 'bars', width: '50', tabWidth: '4' });
		restyle(file, { blur: ['A=low'], solution: [`A=${save}`], width: '40', tabWidth: '4' });
		const text = read();
		assert.match(text, /  \/\/▒▒▒▒▒ ▒▒▒▒▒ ░ ▒ ░ ▒░\n/);
		assert.match(text, new RegExp(`\\t${'▄'.repeat(40)}\\n`));
		clean(file, { tabWidth: '4' });
		assert.equal(read(), 'function f(): number {\n\t// Add them up.\n}\n');
	});

	it('censors with tokens, saves them beside the solution, and restyles to another mode', () => {
		const { dir, file, read } = scratch('f.ts', source);
		const save = join(dir, 'solution.ts');
		censor(file, { lines: '2-5', id: 'A', title: 'Adding up', tests: 'npm test', save, blur: 'high', tokens: 'total', tokenMode: 'unblur', width: '50', tabWidth: '4' });
		assert.match(read(), /  \/\/▒▒▒▒▒ total ▒ ▒ ▒ ▒▒\n\n  \/\/▒▒▒▒▒▒ total▒\n/);
		assert.deepEqual(JSON.parse(readFileSync(join(dir, 'block.json'), 'utf8')), { blur: 'high', tokens: ['total'], tokenMode: 'unblur' });

		restyle(file, { tokenMode: ['A=list'], solution: [`A=${save}`], width: '50', tabWidth: '4' });
		let text = read();
		assert.match(text, /\tTOKENS: total\n/);
		assert.match(text, /  \/\/▒▒▒▒▒ ▒▒▒▒▒ ▒ ▒ ▒ ▒▒\n/);
		const [block] = findBlocks(text.split('\n'));
		assert.deepEqual([block.tests, block.tokens], ['npm test', ['total']]);

		restyle(file, { tokenMode: ['A=cross'], solution: [`A=${save}`], width: '50', tabWidth: '4' });
		text = read();
		assert.doesNotMatch(text, /TOKENS:/);
		assert.match(text, /  \/\/▒▒▒▒▒ xxxxx ▒ ▒ ▒ ▒▒\n/);

		clean(file, { tabWidth: '4' });
		assert.equal(read(), 'function f(): number {\n\t// Add them up.\n}\n');
	});

	it('cleans and restyles censored lines that show strings', () => {
		const tested = ['describe(() => {', "\tit('adds two numbers', () => {", '\t\tcheck();', '\t});', '});', ''].join('\n');
		const { dir, file, read } = scratch('t.ts', tested);
		const save = join(dir, 'solution.ts');
		censor(file, { lines: '2-4', id: 'A', title: 'Adding', tests: 'npm test', save, blur: 'bars', width: '50', tabWidth: '4' });
		assert.match(read(), /\/\/▒▒▒'adds two numbers'▒▒▒▒▒▒▒▒▒\n/);
		restyle(file, { blur: ['A=low'], solution: [`A=${save}`], width: '50', tabWidth: '4' });
		assert.match(read(), /\/\/▒▒▓'adds two numbers'░ ▓▓ ░░ ▓\n/);
		clean(file, { tabWidth: '4' });
		assert.equal(read(), 'describe(() => {\n});\n');
	});

	it('converts older line-comment blocks, keeping the user’s own code', () => {
		const older = [
			'function f(): number {',
			'\t// ████████████████████████████████████████',
			'\t// ████ [B] Adding up ██████████████████████',
			'\t// ████████████████████████████████████████',
			'\t// ▙▄▄▄ START CHALLENGE ▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▟',
			'\t// TESTS: npm test',
			'',
			'\t// ▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒',
			'\treturn 3;',
			'',
			'\t// ▛▀▀▀ END CHALLENGE ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▜',
			'\t// ████████████████████████████████████████',
			'\t// ████████████████████████████████████████',
			'\t// ████████████████████████████████████████',
			'}',
		].join('\n');
		const { file, read } = scratch('f.ts', older);
		restyle(file, { width: '50', tabWidth: '4' });
		const lines = read().split('\n');
		assert.deepEqual(lines.slice(0, 3), ['function f(): number {', '\t/*', `\t${'▄'.repeat(50)}`]);
		assert.ok(lines.includes(`  //${'▒'.repeat(19)}`));
		assert.ok(lines.includes('\treturn 3;'));
		assert.deepEqual(lines.slice(-3), [`\t${'▀'.repeat(50)}`, '\t*/', '}']);
		const [block] = findBlocks(lines);
		assert.deepEqual([block.id, block.title, block.tests], ['B', 'Adding up', 'npm test']);
	});
});
