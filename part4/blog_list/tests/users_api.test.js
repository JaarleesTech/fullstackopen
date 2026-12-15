const assert = require('node:assert')
const { test, after, beforeEach } = require('node:test')
const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const User = require('../models/user')

const api = supertest(app)

beforeEach(async () => {
  await User.deleteMany({})
})

test('users are returned as json', async () => {
  await api
    .get('/api/users')
    .expect(200)
    .expect('Content-Type', /application\/json/)
})

test('a valid user can be created', async () => {
  const newUser = {
    username: 'testuser',
    name: 'Test User',
    password: 'secret123',
  }

  const response = await api
    .post('/api/users')
    .send(newUser)
    .expect(201)
    .expect('Content-Type', /application\/json/)

  assert.strictEqual(response.body.username, newUser.username)
  assert.strictEqual(response.body.name, newUser.name)
  assert.ok(response.body.id)
  assert.strictEqual(response.body.passwordHash, undefined)
})

test('username is missing', async () => {
  const newUser = {
    name: 'Test User',
    password: 'secret123',
  }

  await api
    .post('/api/users')
    .send(newUser)
    .expect(400)
})

test('username must have at least 3 characters', async () => {
  const newUser = {
    username: 'ab',
    name: 'Test User',
    password: 'secret123',
  }

  await api
    .post('/api/users')
    .send(newUser)
    .expect(400)
})

test('password is missing', async () => {
  const newUser = {
    username: 'anotheruser',
    name: 'Test User',
  }

  await api
    .post('/api/users')
    .send(newUser)
    .expect(400)
})

test('password must have at least 3 characters', async () => {
  const newUser = {
    username: 'anotheruser',
    name: 'Test User',
    password: 'ab',
  }

  await api
    .post('/api/users')
    .send(newUser)
    .expect(400)
})

test('username must be unique', async () => {
  const newUser = {
    username: 'uniqueuser',
    name: 'Test User',
    password: 'secret123',
  }

  await api
    .post('/api/users')
    .send(newUser)
    .expect(201)

  await api
    .post('/api/users')
    .send(newUser)
    .expect(400)
})

after(async () => {
  await mongoose.connection.close()
})