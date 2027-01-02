
const User = require("../models/user");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const Recipe = require("../models/recipe");

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const findUserByEmail = (email) =>
    User.findOne({
        email: { $regex: new RegExp(`^${escapeRegex(email)}$`, "i") }
    });

const userSignUp = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const normalizedEmail = email?.trim().toLowerCase();

        if (!name?.trim() || !normalizedEmail || !password) {
            return res.status(400).json({
                error: "Name, email and password are required"
            });
        }

        let user = await findUserByEmail(normalizedEmail);

        if (user) {
            return res.status(400).json({
                error: "Email is already exist"
            });
        }

        const hashPwd = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashPwd
        });

        let token = jwt.sign(
            { email: newUser.email, id: newUser._id },
            process.env.SECRET_KEY
        );

        return res.status(200).json({
            token,
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email
            }
        });

    } catch (err) {
        console.error("SIGNUP ERROR:", err);

        return res.status(500).json({
            error: "Server error. Please try again."
        });
    }
};


const userLogin = async (req, res) => {
    try {
        const { email, password } = req.body;
        const normalizedEmail = email?.trim().toLowerCase();

        if (!normalizedEmail || !password) {
            return res.status(400).json({
                error: "Email and password are required"
            });
        }

        let user = await findUserByEmail(normalizedEmail);

        if (user && await bcrypt.compare(password, user.password)) {

            let token = jwt.sign(
                { email: user.email, id: user._id },
                process.env.SECRET_KEY
            );

            return res.status(200).json({
                token,
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email
                }
            });
        }

        return res.status(400).json({
            error: "Invalid email or password."
        });

    } catch (err) {
        console.error("LOGIN ERROR:", err);

        return res.status(500).json({
            error: "Server error. Please try again."
        });
    }
};


const getUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.json({
            name: user.name,
            email: user.email
        });

    } catch (err) {
        console.error(err);

        res.status(500).json({
            message: err.message
        });
    }
};


const getPublicProfile = async (req, res) => {
    try {
        const user = await User.findById(req.params.id)
            .select("name createdAt");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        // Total recipes created by this user
        const recipeCount = await Recipe.countDocuments({
            createdBy: user._id
        });

        // Total ratings given by this user
        const ratingCount = await Recipe.countDocuments({
            "ratings.userId": user._id
        });

        return res.status(200).json({
            user: {
                id: user._id,
                name: user.name,
                createdAt: user.createdAt
            },
            stats: {
                recipes: recipeCount,
                ratings: ratingCount
            }
        });

    } catch (err) {
        console.error("PUBLIC PROFILE ERROR:", err);

        return res.status(500).json({
            message: err.message
        });
    }
};


const addFavourites = async (req, res) => {
    try {
        const { recipeId } = req.params;

        const user = await User.findById(req.user.id);

        const alreadyExists = user.favourites.some(
            (id) => id.toString() === recipeId
        );

        if (!alreadyExists) {
            user.favourites.push(recipeId);
            await user.save();

            console.log("User favourites:", user.favourites);
        }

        res.status(200).json({
            message: "Recipe added to favourites.",
            favourites: user.favourites,
        });

    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
};


const removeFavourites = async (req, res) => {
    try {
        const { recipeId } = req.params;

        const user = await User.findById(req.user.id);

        user.favourites = user.favourites.filter(
            (id) => id.toString() !== recipeId
        );

        await user.save();

        console.log("Saved user after remove:", user);

        res.status(200).json({
            message: "Recipe removed from favourites.",
            favourites: user.favourites,
        });

    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
};


const getFavourites = async (req, res) => {
    try {
        const user = await User.findById(req.user.id)
            .populate("favourites");

        console.log("User ID:", req.user.id);
        console.log("User Document:", user);
        console.log("Favourites:", user.favourites);

        res.status(200).json(user.favourites);

    } catch (err) {
        console.error(err);

        res.status(500).json({
            message: err.message,
        });
    }
};


const updateProfile = async (req, res) => {
    try {
        const { name } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                message: "Name is required",
            });
        }

        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        user.name = name.trim();

        await user.save();

        return res.status(200).json({
            message: "Profile updated successfully",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                createdAt: user.createdAt,
            }
        });

    } catch (err) {
        console.error(err);

        return res.status(500).json({
            message: err.message,
        });
    }
};


module.exports = {
    userLogin,
    userSignUp,
    getUser,
    getPublicProfile,
    updateProfile,
    addFavourites,
    removeFavourites,
    getFavourites
};
