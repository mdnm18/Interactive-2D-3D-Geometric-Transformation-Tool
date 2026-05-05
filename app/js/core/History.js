/**
 * @module History
 * @description Undo/Redo stack using the Command pattern.
 */
export class History {
  /**
   * @param {number} maxSteps - Maximum number of commands to store.
   */
  constructor(maxSteps = 30) {
    this.maxSteps = maxSteps;
    this.undoStack = [];
    this.redoStack = [];
    this.isExecuting = false;
  }

  /**
   * Push a command to the history.
   * @param {Object} command - Must have { label, undo(), redo() }
   */
  push(command) {
    if (this.isExecuting) return; // Prevent pushing commands while undoing/redoing
    
    this.undoStack.push(command);
    // Clear redo stack when a new action is performed
    this.redoStack = [];
    
    if (this.undoStack.length > this.maxSteps) {
      this.undoStack.shift();
    }
  }

  /**
   * Undo the last command.
   * @returns {string|null} Label of the undone command, or null if nothing to undo.
   */
  undo() {
    if (!this.canUndo()) return null;
    
    this.isExecuting = true;
    const command = this.undoStack.pop();
    command.undo();
    this.redoStack.push(command);
    this.isExecuting = false;
    
    return command.label;
  }

  /**
   * Redo the previously undone command.
   * @returns {string|null} Label of the redone command, or null if nothing to redo.
   */
  redo() {
    if (!this.canRedo()) return null;
    
    this.isExecuting = true;
    const command = this.redoStack.pop();
    command.redo();
    this.undoStack.push(command);
    this.isExecuting = false;
    
    return command.label;
  }

  /**
   * @returns {boolean} True if there are commands to undo.
   */
  canUndo() {
    return this.undoStack.length > 0;
  }

  /**
   * @returns {boolean} True if there are commands to redo.
   */
  canRedo() {
    return this.redoStack.length > 0;
  }

  /**
   * Get the labels of the commands in the undo stack.
   * @returns {string[]} Array of command labels
   */
  getStack() {
    return this.undoStack.map(cmd => cmd.label);
  }
  
  /**
   * Clear both stacks.
   */
  clear() {
    this.undoStack = [];
    this.redoStack = [];
  }
}
