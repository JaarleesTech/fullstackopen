const dummy = (blogs) => {
  return 1
}

const totalLikes = (blogs) => {
  const reducer = (sum, blog) => {
    return sum + blog.likes
  }

  return blogs.reduce(reducer, 0)
}

const favoriteBlog = (blogs) => {
  const reducer = (favorite, blog) => {
    return blog.likes > favorite.likes ? blog : favorite
  }

  return blogs.reduce(reducer)
}

const mostBlogs = (blogs) => {
  const authors = blogs.map(blog => blog.author)

  const counts = authors.reduce((counts, author) => {
    counts[author] = (counts[author] || 0) + 1
    return counts
  }, {})

  const result = Object.entries(counts).reduce((most, current) => {
    return current[1] > most[1] ? current : most
  })

  return {
    author: result[0],
    blogs: result[1]
  }
}

const mostLikes = (blogs) => {
  const likesByAuthor = blogs.reduce((counts, blog) => {
    counts[blog.author] = (counts[blog.author] || 0) + blog.likes
    return counts
  }, {})

  const result = Object.entries(likesByAuthor).reduce((most, current) => {
    return current[1] > most[1] ? current : most
  })

  return {
    author: result[0],
    likes: result[1]
  }
}

module.exports = {
  dummy,
  totalLikes,
  favoriteBlog,
  mostBlogs,
  mostLikes
}