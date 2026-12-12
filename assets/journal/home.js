const groups = [...document.querySelectorAll('.year-group')];
const posts = groups.flatMap(group => [...group.querySelectorAll('li')]);
const query = document.querySelector('#query');
const topic = document.querySelector('#topic');
const year = document.querySelector('#year');
const reset = document.querySelector('#reset');

for (const group of groups) {
  year.add(new Option(group.dataset.year, group.dataset.year));
}

function filterPosts() {
  const term = query.value.trim().toLowerCase();
  let count = 0;
  for (const group of groups) {
    let visible = 0;
    for (const row of group.querySelectorAll('li')) {
      const matches = (!year.value || year.value === group.dataset.year)
        && (!topic.value || topic.value === row.dataset.topic)
        && (row.textContent + ' ' + row.dataset.tags).toLowerCase().includes(term);
      row.hidden = !matches;
      if (matches) visible++;
    }
    group.hidden = !visible;
    count += visible;
  }
  document.querySelector('#count').textContent = count ? '共 ' + count + ' 篇' : '没有找到符合条件的文章';
  reset.hidden = !(term || topic.value || year.value);
}

query.addEventListener('input', filterPosts);
topic.addEventListener('change', filterPosts);
year.addEventListener('change', filterPosts);
reset.addEventListener('click', () => {
  year.value = topic.value = query.value = '';
  filterPosts();
  query.focus();
});
document.querySelector('.filters').hidden = false;
filterPosts();
