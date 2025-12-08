const { query, queryResult } = require('../db/connection');

class TagService {
  // Get all tags
  async getAllTags() {
    return await query('SELECT * FROM tags ORDER BY name ASC');
  }

  // Create tag
  async createTag(data) {
    const { name } = data;
    
    try {
      const result = await queryResult('INSERT INTO tags (name) VALUES (?)', [name]);
      return { id: result.insertId, name };
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        throw new Error('Tag already exists');
      }
      throw error;
    }
  }

  // Delete tag
  async deleteTag(id) {
    await query('DELETE FROM tags WHERE id = ?', [id]);
    return { success: true };
  }
}

module.exports = new TagService();

