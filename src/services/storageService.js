const path = require("path");
const fs = require("fs");
const env = require("../config/env");

class LocalStorageProvider {
  constructor(baseDir) {
    this.baseDir = baseDir;
    if (!fs.existsSync(baseDir)) {
      fs.mkdirSync(baseDir, { recursive: true });
    }
  }

  save(file) {
    return {
      fileName: file.filename,
      filePath: path.join(this.baseDir, file.filename)
    };
  }
}

class StorageService {
  constructor(provider) {
    this.provider = provider;
  }

  save(file) {
    return this.provider.save(file);
  }
}

const storageService = new StorageService(new LocalStorageProvider(path.resolve(env.uploadDir)));

module.exports = { StorageService, LocalStorageProvider, storageService };
