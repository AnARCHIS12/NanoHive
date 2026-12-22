// Run once at container start: njs nh-migrate.js
// server-config.json is public (served and inlined into every page), so a guest
// password saved there by an older panel moves to a file that is never served.
import fs from 'fs';

function migrate(dir) {
  const config = dir + '/server-config.json';
  const srv = JSON.parse(fs.readFileSync(config));
  if (!Object.prototype.hasOwnProperty.call(srv, 'guestPassword')) return false;
  if (srv.guestPassword) {
    try { fs.mkdirSync(dir + '/private', { mode: 0o700 }); } catch (e) { if (e.code !== 'EEXIST') throw e; }
    // A password already stored privately is newer than a public leftover.
    try {
      fs.writeFileSync(dir + '/private/guest-password', String(srv.guestPassword), { mode: 0o600, flag: 'wx' });
    } catch (e) { if (e.code !== 'EEXIST') throw e; }
  }
  delete srv.guestPassword;
  fs.writeFileSync(config, JSON.stringify(srv).replace(/</g, '\\u003c'));
  return true;
}

if (migrate('/data/nh')) console.log('[nanohive-secure] guest password moved out of the public config: change it in Audiobookshelf');
