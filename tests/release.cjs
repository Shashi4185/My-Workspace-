const fs=require('node:fs');
const version=process.env.GITHUB_SHA;
if(!/^[a-f0-9]{40}$/.test(version||''))throw Error('Expected a Git commit ID');
const file='web/index.html';
const count=require('node:child_process').execFileSync('git',['rev-list','--first-parent','--count','69631551fc8018355a608e7c64ea38543a5f5c6f..'+version],{encoding:'utf8'}).trim();
const label='v0.'+count;
const html=fs.readFileSync(file,'utf8')
 .replace('<html lang="en">','<html lang="en" data-release="'+version+'" data-version="'+label+'">')
 .replace(/(src|href)="((?:js|css|assets)\/[^"?]+|manifest\.webmanifest|favicon\.ico)"/g,'$1="$2?v='+version+'"');
if(!html.includes('js/app.js?v='+version)||!html.includes('data-release="'+version+'"'))throw Error('Release stamp failed');
fs.writeFileSync(file,html);
fs.writeFileSync('web/version.json',JSON.stringify({version,label}));
