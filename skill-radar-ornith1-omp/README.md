# model
Ornith 1.0 35b
29.2%/128K
so it is really 256k context, so really this session used about 15% context


# results
I felt like omp was fast to respond. It wasn't super long. That's more on the model

Not great
1) url had a user named dave, 
2) bc url had dave, link was invalid
3) even after going to localhost:8000:/index.html, the website looks nice, but user wasn't able to enter information. I guess prompt didn't specify that they could edit the names. It said the slider was where the user could change the data. But assums these are the only skills we would need
4) changing the dials doesn't change the number, but does change the chart
5) the share url doesn't work

# prompt
I want you to create a website that helps someone jot down their skills and assign how skilled they are. I want to use a radar chart (also called a spider chart or web chart) to display the skills. I want the UI to sort of look like trading card so people can share their card to others. The url should have all the info they need so it's completely static. I want the user to be able to easily fill out the data to populate the radar chart. I want it to be desktop and mobile friendly. Pick An aesthetically pleasing theme
