git branch -M mainconst path = require('node:path')
const { createWriteStream ,createReadStream , readFileSync , writeFileSync } = require('node:fs')
const { pipeline } = require('node:stream/promises')


// // 1. Use a readable stream to read a file in chunks and log each chunk.
// const filePath = path.join(__dirname, 'big.txt')
// const readStream = createReadStream(filePath, {encoding:'utf-8' , highWaterMark: 80})

// readStream.on('data', (chunk) => {
//   console.log(chunk);
// }); 

// readStream.on('end', () => {
//   console.log('File copied using streams.');
// });

// readStream.on('error', (err) => {
//   console.error('Error reading file:', err);
// });




// // 2. Use readable and writable streams to copy content from one file to another.
// function copyFile(source, destination) {
//     const readStream = createReadStream(source, {encoding:'utf-8'})
//     const writeStream = createWriteStream(destination, {encoding:'utf-8'})
//     readStream.pipe(writeStream)

//     writeStream.on('end', () => {
//         console.log('File copied successfully.');
//     })

//     readStream.on('error', (err) => {
//         console.error('Error reading source file:', err);
//     })

//     writeStream.on('error', (err) => {
//         console.error('Error writing to dest file:', err);
//     })
// }

// copyFile(path.join(__dirname, 'big.txt'), path.join(__dirname, 'test_copy.txt'))



// // 3. Create a pipeline that reads a file, compresses it, and writes it to another file.
// async function pipFiles(source, destination) {
//     const readStream = createReadStream(source, {encoding:'utf-8'})
//     const writeStream = createWriteStream(destination, {encoding:'utf-8'})

//     await pipeline(
//         createReadStream(source, {encoding:'utf-8'}),
//         createWriteStream(destination, {encoding:'utf-8'})
//     )
//     console.log('Pipeline completed successfully.');

// }

// pipFiles(path.join(__dirname, 'big.txt'), path.join(__dirname, 'pipeline.txt'))



// *** Part2 ***
const http = require('node:http')
const port = 3000

const server = http.createServer((req, res) => {
    const filePath = path.join(__dirname, 'users.json')
    const { method, url } = req
//1. Create an API that adds a new user to your users stored in a JSON file.
    if (method === 'POST' && url === '/users') {
        let body = ''
        
        req.on('data', (chunk) => {
            body += chunk.toString()
        })
        
        req.on('end', () => {
            const newUser = JSON.parse(body)
            let usersArray = []
            
            try {
                const data = readFileSync(filePath, 'utf-8')
                if (data) {
                    usersArray = JSON.parse(data)
                }
            } catch (err) {
            }
                
            let isExist = false
            for (let i = 0; i < usersArray.length; i++) {
                if (usersArray[i].email === newUser.email) {
                    isExist = true
                }
            }
            
            if (isExist) {
                
                res.write(JSON.stringify({ error: 'Email already exists!' }))
                res.end()
                
            }
            
            usersArray.push(newUser)
            
            writeFileSync(filePath, JSON.stringify(usersArray, null, 2), 'utf-8')
            
            
            res.write(JSON.stringify({ message: 'User added successfully' }))
            res.end()
        })
// 2. Create an API that updates an existing user's name, age, or email by their ID. The user ID should be retrieved from the URL
    } else if (method === 'PATCH' && url.startsWith('/user/')) {
        const idFromUrl = url.split('/')[2]
        const userId = parseInt(idFromUrl)
        
        let body = ''
        
        req.on('data', (chunk) => {
            body += chunk.toString()
        })
        
        req.on('end', () => {
            const updatedData = JSON.parse(body)
            let usersArray = []
            
            try {
                const data = readFileSync(filePath, 'utf-8')
                if (data) {
                    usersArray = JSON.parse(data)
                }
            } catch (err) {
            }
            
            let userIndex = -1
            for (let i = 0; i < usersArray.length; i++) {
                if (usersArray[i].id === userId) {
                    userIndex = i
                }
            }
            
            if (userIndex === -1) {
                
                res.write(JSON.stringify({ error: 'User not found!' }))
                res.end()
                
            }
            
            if (updatedData.name !== undefined) {
                usersArray[userIndex].name = updatedData.name
            }
            if (updatedData.age !== undefined) {
                usersArray[userIndex].age = updatedData.age
            }
            if (updatedData.email !== undefined) {
                let emailCheck = false
                for (let i = 0; i < usersArray.length; i++) {
                    if (usersArray[i].email === updatedData.email && usersArray[i].id !== userId) {
                        emailCheck = true

                    }
                }
                
                if (emailCheck) {
                    
                    res.write(JSON.stringify({ error: 'Email already exists with another user!' }))
                    res.end()
                    
                }
                
                usersArray[userIndex].email = updatedData.email
            }
            
            writeFileSync(filePath, JSON.stringify(usersArray, null, 2), 'utf-8')
            
            
            res.write(JSON.stringify({ message: 'User updated successfully', user: usersArray[userIndex] }))
            res.end()
        })
//3. Create an API that deletes a User by ID. The user id should be retrieved from the URL
    }else if (method === 'DELETE' && url.startsWith('/user/')) {
        const idFromUrl = url.split('/')[2]
        const userId = parseInt(idFromUrl)
        
        let usersArray = []
        
        try {
            const data = readFileSync(filePath, 'utf-8')
            if (data) {
                usersArray = JSON.parse(data)
            }
        } catch (err) {
        }
        
        let userIndex = -1
        for (let i = 0; i < usersArray.length; i++) {
            if (usersArray[i].id === userId) {
                userIndex = i
            }
        }
        
        if (userIndex === -1) {
            res.write(JSON.stringify({ error: 'User not found!' }))
            res.end()
        } else {
            usersArray.splice(userIndex, 1)
            writeFileSync(filePath, JSON.stringify(usersArray, null, 2), 'utf-8')
            res.write(JSON.stringify({ message: 'User deleted successfully' }))
            res.end()
        }
//4. Create an API that gets all users from the JSON file.
    }else if (method === 'GET' && url === '/user') {
        let usersArray = []
        
        try {
            const data = readFileSync(filePath, 'utf-8')
            if (data) {
                usersArray = JSON.parse(data)
            }
        } catch (err) {
        }
        
        res.write(JSON.stringify(usersArray, null, 2))
        res.end()
// 5. Create an API that gets User by ID.
    } else if (method === 'GET' && url.startsWith('/user/')) {
        const idFromUrl = url.split('/')[2]
        const userId = parseInt(idFromUrl)
        
        let usersArray = []
        
        try {
            const data = readFileSync(filePath, 'utf-8')
            if (data) {
                usersArray = JSON.parse(data)
            }
        } catch (err) {
        }
        
        let foundUser = null
        for (let i = 0; i < usersArray.length; i++) {
            if (usersArray[i].id === userId) {
                foundUser = usersArray[i]
            }
        }
        
        if (foundUser === null) {
            res.write(JSON.stringify({ error: 'User not found!' }))
            res.end()
        } else {
            res.write(JSON.stringify(foundUser, null, 2))
            res.end()
        }
    }else {
        
        res.write(JSON.stringify({ error: 'Not Found' }))
        res.end()
    }
})

server.listen(port, () => {
    console.log('Server is running on port ' + port)
})

// 1. What is the Node.js Event Loop?
// it's a mechanism that make Node.js to handle multiple tasks at the same time even though JS is single-threaded

// 2. What is Libuv and What Role Does It Play in Node.js?
// libuv is a multi-platform C library that provides support for asynchronous I/O operations it is responsible for handling the event loop, managing threads, and providing an abstraction layer for file system operations 

// 3. How Does Node.js Handle Asynchronous Operations Under the Hood?
// Under the hood node.js handles asynchronous operations by acting as a coordinator that delegates heavy work to the background , it excute code line by line and if it encounters an asynchronous operation it registers a callback function and continues executing the rest of the code once the operation is completed it pushes the callback function to the event loop queue and executes it 

// 4.What is the Difference Between the Call Stack, Event Queue, and Event Loop in Node.js?
// the call stack is a data structure that keeps track of the currently executing functions in a LIFO manner 
// the event queue is a queue that holds the callback functions that are waiting to be executed once the call stack is empty
// it's a mechanism that make Node.js to handle multiple tasks at the same time even though JS is single-threaded

// 5. What is the Node.js Thread Pool and How to Set the Thread Pool Size?
// The Node.js Thread Pool is a background feature provided by the Libuv library that allows Node.js to handle heavy, blocking operations
// to set the thread pool size we can use the environment variable UV_THREADPOOL_SIZE it takes a number as a default value of 4 and the maximum value is 128