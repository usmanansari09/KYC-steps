import fs from 'fs';
import path from 'path';

function listSourceFiles(dir: string): string[] {
  return fs.readdirSync(dir).flatMap((name) => {
    const fullPath = path.join(dir, name);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) return listSourceFiles(fullPath);
    return /\.tsx?$/.test(name) ? [fullPath] : [];
  });
}

describe('intentional app logging policy', () => {
  it('does not log KYC payloads or other source data in app code', () => {
    const sourceFiles = listSourceFiles(path.join(__dirname, '..', 'src'));
    const offenders = sourceFiles.filter((file) => /console\.(log|info|debug|warn|error)/.test(fs.readFileSync(file, 'utf8')));
    expect(offenders).toEqual([]);
  });
});
