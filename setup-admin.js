'use strict';
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
try {
  const env = fs.readFileSync(path.join(__dirname, '.env'), 'utf8');
  for (const line of env.split(/\r?\n/)) {
    const t=line.trim(); if(!t||t.startsWith('#')) continue;
    const i=t.indexOf('='); if(i<1) continue;
    const k=t.slice(0,i).trim(); let v=t.slice(i+1).trim();
    if((v.startsWith('"')&&v.endsWith('"'))||(v.startsWith("'")&&v.endsWith("'")))v=v.slice(1,-1);
    if(process.env[k]===undefined)process.env[k]=v;
  }
} catch(e) { if(e.code!=='ENOENT') throw e; }
const {pool}=require('./config/db');
(async()=>{
  const email=String(process.env.ADMIN_EMAIL||'').trim().toLowerCase();
  const name=String(process.env.ADMIN_NAME||'').trim();
  const password=String(process.env.ADMIN_PASSWORD||'');
  if(!email||!name||password.length<12) {
    console.error('Set ADMIN_EMAIL, ADMIN_NAME and ADMIN_PASSWORD (at least 12 characters) in your terminal environment before running this command.');
    process.exitCode=1; return;
  }
  const salt=crypto.randomBytes(16);
  const hash=await new Promise((resolve,reject)=>crypto.scrypt(password,salt,64,{N:16384,r:8,p:1},(e,k)=>e?reject(e):resolve(k)));
  const stored=`scrypt$16384$8$1$${salt.toString('hex')}$${hash.toString('hex')}`;
  await pool.query(`INSERT INTO admin_users(full_name,email,password_hash,role,is_active)
    VALUES($1,$2,$3,'admin',TRUE)
    ON CONFLICT(email) DO UPDATE SET full_name=EXCLUDED.full_name,password_hash=EXCLUDED.password_hash,role='admin',is_active=TRUE`,
    [name,email,stored]);
  console.log(`Administrator account created/updated for ${email}.`);
})().catch(e=>{console.error('Admin setup failed:',e.message);process.exitCode=1;}).finally(()=>pool.end());
