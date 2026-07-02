module.exports = {
  format: (iso) => {
    if (!iso) return '';
    const d = new Date(iso);
    return d.getFullYear() + '-' + (d.getMonth()+1) + '-' + d.getDate() + ' ' + d.getHours() + ':' + d.getMinutes();
  }
};
