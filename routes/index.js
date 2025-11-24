var express = require('express');
var router = express.Router();

/* GET home page. */
router.get('/', function(req, res, next){
  try {
    req.db.query('SELECT * FROM todos;', (err, results) => {
      if (err) {
        console.error('Error fetching todos:', err);
        return res.status(500).send('Error fetching todos');
      }
      res.render('index', { title: 'My Simple TODO', todos: results });
    });
  } catch (error) {
    console.error('Error fetching items:', error);
    res.status(500).send('Error fetching items');
  }
});

router.post('/create', function (req, res, next) {
  let { task } = req.body;

  // Backend validation: don't allow blank or whitespace-only tasks
  task = task ? task.trim() : '';
  if (!task) {
    console.warn('Attempted to create blank task, ignoring.');
    return res.redirect('/'); // could also flash an error if you add flash messages
  }

  try {
    req.db.query('INSERT INTO todos (task) VALUES (?);', [task], (err, results) => {
      if (err) {
        console.error('Error adding todo:', err);
        return res.status(500).send('Error adding todo');
      }
      console.log('Todo added successfully:', results);
      res.redirect('/');
    });
  } catch (error) {
    console.error('Error adding todo:', error);
    res.status(500).send('Error adding todo');
  }
});

router.post('/delete', function (req, res, next) {
  const { id } = req.body;
  try {
    req.db.query('DELETE FROM todos WHERE id = ?;', [id], (err, results) => {
      if (err) {
        console.error('Error deleting todo:', err);
        return res.status(500).send('Error deleting todo');
      }
      console.log('Todo deleted successfully:', results);
      res.redirect('/');
    });
  } catch (error) {
    console.error('Error deleting todo:', error);
    res.status(500).send('Error deleting todo');
  }
});

/**
 * Edit a task description
 * Expects: id, task in req.body
 */
router.post('/edit', function (req, res, next) {
  let { id, task } = req.body;

  task = task ? task.trim() : '';
  if (!task) {
    console.warn('Attempted to edit task to blank value, ignoring.');
    return res.redirect('/');
  }

  try {
    req.db.query(
      'UPDATE todos SET task = ? WHERE id = ?;',
      [task, id],
      (err, results) => {
        if (err) {
          console.error('Error updating todo:', err);
          return res.status(500).send('Error updating todo');
        }
        console.log('Todo updated successfully:', results);
        res.redirect('/');
      }
    );
  } catch (error) {
    console.error('Error updating todo:', error);
    res.status(500).send('Error updating todo');
  }
});

/**
 * Mark a task as Completed
 * Expects: id in req.body
 * Assumes there is a "state" column with values like "Not Completed" / "Completed"
 */
router.post('/complete', function (req, res, next) {
  const { id } = req.body;

  // Change this column name if your table uses a different one
  const sql = 'UPDATE todos SET state = ? WHERE id = ?;';

  try {
    req.db.query(sql, ['Completed', id], (err, results) => {
      if (err) {
        console.error('Error completing todo:', err); // <- check terminal for details
        return res.status(500).send('Error completing todo');
      }
      console.log('Todo marked as Completed:', results);
      res.redirect('/');
    });
  } catch (error) {
    console.error('Error completing todo (exception):', error);
    res.status(500).send('Error completing todo');
  }
});

module.exports = router;
