const assert = require('node:assert')
const { test, after, beforeEach, describe } = require('node:test')
const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const Blog = require('../models/blog')
const User = require('../models/user')
const jwt = require('jsonwebtoken')

const api = supertest(app)

const initialBlogs = [
  {
    title: 'React patterns',
    author: 'Michael Chan',
    url: 'https://reactpatterns.com/',
    likes: 7,
  },
  {
    title: 'Go To Statement Considered Harmful',
    author: 'Edsger W. Dijkstra',
    url: 'https://example.com/go-to',
    likes: 5,
  },
]

describe('when there are initially some blogs saved', () => {
  let testUser
   let token

 beforeEach(async () => {
  await Blog.deleteMany({})
  await User.deleteMany({})

  testUser = await User.create({
    username: 'testuser',
    name: 'Test User',
    passwordHash: 'hashedpassword',
  })

  token = jwt.sign(
    {
      username: testUser.username,
      id: testUser._id,
    },
    process.env.SECRET
  )

  const blogs = initialBlogs.map(blog => ({
    ...blog,
    user: testUser._id,
  }))

  const savedBlogs = await Blog.insertMany(blogs)

  testUser.blogs = savedBlogs.map(blog => blog._id)
  await testUser.save()
})

  describe('viewing blogs', () => {
    test('blogs are returned as json', async () => {
      await api
        .get('/api/blogs')
        .expect(200)
        .expect('Content-Type', /application\/json/)
    })

    test('all blogs are returned', async () => {
      const response = await api.get('/api/blogs')

      assert.strictEqual(response.body.length, initialBlogs.length)
    })

    test('blogs have an id property', async () => {
      const response = await api.get('/api/blogs')

      assert(response.body[0].id)
    })
  })

  describe('addition of a new blog', () => {
    test('a valid blog can be added', async () => {
      const newBlog = {
        title: 'Understanding Async/Await',
        author: 'Mohamed Jama',
        url: 'https://example.com/async-await',
        likes: 8,
      }

      await api
        .post('/api/blogs')
        .set('Authorization', `Bearer ${token}`)
        .send(newBlog)
        .expect(201)
        .expect('Content-Type', /application\/json/)

      const response = await api.get('/api/blogs')

      assert.strictEqual(response.body.length, initialBlogs.length + 1)

      const titles = response.body.map(blog => blog.title)
      assert(titles.includes('Understanding Async/Await'))
    })

    test('if likes is missing, it defaults to 0', async () => {
      const newBlog = {
        title: 'Understanding Node.js',
        author: 'Test Author',
        url: 'https://example.com/nodejs',
      }

      const response = await api
        .post('/api/blogs')
        .set('Authorization', `Bearer ${token}`)
        .send(newBlog)
        .expect(201)
        .expect('Content-Type', /application\/json/)

      assert.strictEqual(response.body.likes, 0)
    })

  test('blog creation fails with status 401 if token is missing', async () => {
    const newBlog = {
      title: 'Unauthorized blog',
      author: 'Test Author',
      url: 'https://example.com/unauthorized',
      likes: 5,
    }

    await api
      .post('/api/blogs')
      .send(newBlog)
      .expect(401)

    const blogsAtEnd = await Blog.find({})

      assert.strictEqual(blogsAtEnd.length, initialBlogs.length)
    })
  })

  describe('deletion of a blog', () => {
    test('a blog can be deleted', async () => {
      const blogsAtStart = await Blog.find({})
      const blogToDelete = blogsAtStart[0]

      await api
        .delete(`/api/blogs/${blogToDelete.id}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(204)

      const blogsAtEnd = await Blog.find({})

      assert.strictEqual(
        blogsAtEnd.length,
        blogsAtStart.length - 1
      )

      const titles = blogsAtEnd.map(blog => blog.title)

      assert(!titles.includes(blogToDelete.title))
    })
  })

  describe('updating a blog', () => {
   test('succeeds with a valid id and updates the blog', async () => {
    const blogsAtStart = await Blog.find({})
    const blogToUpdate = blogsAtStart[0]

    const updatedBlog = {
      title: blogToUpdate.title,
      author: blogToUpdate.author,
      url: blogToUpdate.url,
      likes: 25,
    }

    const response = await api
      .put(`/api/blogs/${blogToUpdate.id}`)
      .send(updatedBlog)
      .expect(200)
      .expect('Content-Type', /application\/json/)

    assert.strictEqual(response.body.id, blogToUpdate.id)
    assert.strictEqual(response.body.likes, 25)

    const blogInDatabase = await Blog.findById(blogToUpdate.id)

    assert.strictEqual(blogInDatabase.likes, 25)
   })
 })
})

after(async () => {
  await mongoose.connection.close()
})
