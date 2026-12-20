import { readFileSync, writeFileSync, existsSync, mkdirSync, renameSync, copyFileSync } from 'fs';
import { writeFile, rename } from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

class UltraDB {
    #path;
    #saveTimer = null;
    #last = null;
    #writing = false;
    #again = false;
    
    constructor() {
        this.#path = path.join(__dirname, 'database.json');
        
        const dir = path.dirname(this.#path);
        if (!existsSync(dir)) {
            mkdirSync(dir, { recursive: true });
        }
        
        this.data = this.#load();

        // Save also on a timer (catches nested changes the proxy can't see) and on exit.
        setInterval(() => this.#flush(), 30_000).unref();
        setInterval(() => {
            try { if (existsSync(this.#path)) copyFileSync(this.#path, this.#path + '.bak'); } catch (e) {}
        }, 30 * 60_000).unref();
        process.on('exit', () => this.#flushSync());

        return this.#createProxy();
    }
    
    #load() {
        const readJson = (file) => {
            if (!existsSync(file)) return null;
            const raw = readFileSync(file, 'utf-8');
            return raw.trim() ? JSON.parse(raw) : null;
        };
        for (const file of [this.#path, this.#path + '.tmp', this.#path + '.bak']) {
            try {
                const parsed = readJson(file);
                if (parsed) {
                    if (!parsed.groups) parsed.groups = {};
                    if (!parsed.users) parsed.users = {};
                    if (parsed.dev === undefined) parsed.dev = false;
                    if (file !== this.#path) console.warn(`⚠️ UltraDB: recovered data from ${path.basename(file)}`);
                    return parsed;
                }
            } catch (e) {
                console.error(`⚠️ UltraDB: ${path.basename(file)} is corrupted: ${e?.message || e}`);
            }
        }
        // Nothing readable: keep a copy of the broken file instead of silently wiping it.
        try {
            if (existsSync(this.#path)) copyFileSync(this.#path, `${this.#path}.corrupt-${Date.now()}`);
        } catch (e) {}
        return { groups: {}, users: {}, dev: false };
    }

    #save() {
        if (this.#saveTimer) clearTimeout(this.#saveTimer);
        this.#saveTimer = setTimeout(() => {
            this.#saveTimer = null;
            this.#flush();
        }, 2000);
    }

    // Async + atomic: write to a temp file, then rename. Never leaves a half-written file.
    async #flush() {
        if (this.#writing) { this.#again = true; return; }
        this.#writing = true;
        try {
            const json = JSON.stringify(this.data);
            if (json !== this.#last) {
                const tmp = this.#path + '.tmp';
                await writeFile(tmp, json);
                await rename(tmp, this.#path);
                this.#last = json;
            }
        } catch (e) {
            console.error('⚠️ UltraDB save failed:', e?.message || e);
        } finally {
            this.#writing = false;
            if (this.#again) { this.#again = false; this.#save(); }
        }
    }

    #flushSync() {
        try {
            const json = JSON.stringify(this.data);
            if (json === this.#last) return;
            const tmp = this.#path + '.tmp';
            writeFileSync(tmp, json);
            renameSync(tmp, this.#path);
            this.#last = json;
        } catch (e) {}
    }

    #isValidId(id) {
        return id && !id.includes('@newsletter') && !id.includes('@lid') && id.includes('@');
    }
    
    #createProxy() {
        const self = this;
        
        return new Proxy(this.data, {
            get(target, prop) {
                if (prop === 'groups') {
                    return new Proxy(target.groups, {
                        get(groupTarget, groupId) {
                            if (!self.#isValidId(groupId)) return undefined;
                            if (!groupTarget[groupId]) {
                                groupTarget[groupId] = {};
                                self.#save();
                            }
                            return new Proxy(groupTarget[groupId], {
                                set(obj, key, val) {
                                    if (val === false || val === 0 || val === undefined || val === null) {
                                        delete obj[key];
                                    } else {
                                        obj[key] = val;
                                    }
                                    if (Object.keys(obj).length === 0) {
                                        delete groupTarget[groupId];
                                    }
                                    self.#save();
                                    return true;
                                },
                                deleteProperty(obj, key) {
                                    delete obj[key];
                                    if (Object.keys(obj).length === 0) {
                                        delete groupTarget[groupId];
                                    }
                                    self.#save();
                                    return true;
                                }
                            });
                        },
                        set(groupTarget, groupId, val) {
                            if (!self.#isValidId(groupId)) return false;
                            if (val && typeof val === 'object' && Object.keys(val).length > 0) {
                                groupTarget[groupId] = val;
                            } else {
                                delete groupTarget[groupId];
                            }
                            self.#save();
                            return true;
                        },
                        deleteProperty(groupTarget, groupId) {
                            delete groupTarget[groupId];
                            self.#save();
                            return true;
                        }
                    });
                }
                
                if (prop === 'users') {
                    return new Proxy(target.users, {
                        get(userTarget, userId) {
                            if (!self.#isValidId(userId)) return undefined;
                            if (!userTarget[userId]) {
                                userTarget[userId] = {};
                                self.#save();
                            }
                            return new Proxy(userTarget[userId], {
                                set(obj, key, val) {
                                    if (val === false || val === 0 || val === undefined || val === null) {
                                        delete obj[key];
                                    } else {
                                        obj[key] = val;
                                    }
                                    if (Object.keys(obj).length === 0) {
                                        delete userTarget[userId];
                                    }
                                    self.#save();
                                    return true;
                                },
                                deleteProperty(obj, key) {
                                    delete obj[key];
                                    if (Object.keys(obj).length === 0) {
                                        delete userTarget[userId];
                                    }
                                    self.#save();
                                    return true;
                                }
                            });
                        },
                        set(userTarget, userId, val) {
                            if (!self.#isValidId(userId)) return false;
                            if (val && typeof val === 'object' && Object.keys(val).length > 0) {
                                userTarget[userId] = val;
                            } else {
                                delete userTarget[userId];
                            }
                            self.#save();
                            return true;
                        },
                        deleteProperty(userTarget, userId) {
                            delete userTarget[userId];
                            self.#save();
                            return true;
                        }
                    });
                }
                
                if (prop === 'dev') {
                    return target.dev;
                }
                
                return target[prop];
            },
            
            set(target, prop, val) {
                if (prop === 'groups' || prop === 'users') {
                    return false;
                }
                target[prop] = val;
                self.#save();
                return true;
            }
        });
    }
}

export default UltraDB;