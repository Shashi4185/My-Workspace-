const practice=(()=>{
// Two short function challenges per roadmap lesson. Cases are data, never source.
const bank=[
[['Convert numeric text to an integer.','int(x)','42',42,'007',7,'-9',-9],['Return the number of characters in the integer x, including any minus sign.','len(str(x))',24,2,-555,4,0,1]],
[['Return the units digit of a nonnegative integer.','x % 10',83,3,90,0,7,7],['Return the number of full hours in x minutes.','x // 60',125,2,59,0,60,1]],
[['Return "positive", "negative" or "zero" for this integer.','"positive" if x > 0 else "negative" if x < 0 else "zero"',3,'positive',0,'zero',-9,'negative'],['Return "even" or "odd" for an integer.','"odd" if x % 2 else "even"',8,'even',-3,'odd',0,'even']],
[['Sum the integers from 1 through x using a loop.','!total = 0\n    for n in range(1, x+1):\n        total += n\n    return total',5,15,0,0,10,55],['Count negative numbers in the list.','len([v for v in x if v < 0])',[-3,0,7,-2],2,[],0,[3],0]],
[['Return the area of a rectangle given [width, height].','x[0] * x[1]',[3,5],15,[0,7],0,[8,2],16],['Convert Celsius to Fahrenheit using F = C × 9/5 + 32.','x * 9 / 5 + 32',0,32,100,212,-40,-40]],
[['Return the square of a number.','x * x',3,9,-5,25,0,0],['Return a greeting in the form "Hello, Sam!" for a given name.','"Hello, " + x + "!"','Sam','Hello, Sam!','Li','Hello, Li!','Ana','Hello, Ana!']],
[['Return the largest number in a nonempty list.','max(x)',[3,8,1],8,[-9,-2],-2,[0],0],['Count how often 0 occurs in a list.','x.count(0)',[0,2,0],2,[],0,[0],1]],
[['Return the last two elements of the list in order.','x[-2:]',[1,2,3],[2,3],[4],[4],[],[]],['Return every second character starting at index 0.','x[::2]','banana','bnn','abc','ac','','']],
[['Return the squares of the even numbers in order.','[v*v for v in x if v % 2 == 0]',[2,3,4],[4,16],[-2,0],[4,0],[1],[]],['Return the length of each word in a list.','[len(v) for v in x]',['car','train'],[3,5],[''],[0],[],[]]],
[['Convert x to a tuple and return the sum of its first and last values.','tuple(x)[0] + tuple(x)[-1]',[3,5,7],10,[-4,8],4,[9],18],['Convert x to a tuple and count occurrences of its first element.','tuple(x).count(x[0])',[3,1,3],2,[7],1,[2,2,2],3]],
[['Return the number of distinct elements in the list.','len(set(x))',[1,1,2],2,[],0,[8,8,8],1],['Given two lists in x, count their distinct shared values.','len(set(x[0]) & set(x[1]))',[[1,1,2],[1,2]],2,[[2],[3]],0,[[1],[]],0]],
[['Count the distinct keys in the dictionary.','len(x)',{a:1,b:1},2,{},0,{key:3},1],['Return the value of "score" or 0 if absent.','x.get("score", 0)',{score:8},8,{points:42},0,{score:-1},-1]],
[['Remove surrounding whitespace and lowercase the text.','x.strip().lower()','  HELLO ','hello','PyThOn','python','  ',''],['Count the words separated by whitespace.','len(x.split())','red  blue',2,'',0,'a b c',3]],
[['Write a lambda that triples x and return its result.','(lambda n: n*3)(x)',2,6,-4,-12,0,0],['Use a lambda to sort the numbers by absolute value.','sorted(x, key=lambda n: abs(n))',[-9,3,1],[1,3,-9],[-2,4],[-2,4],[],[]]],
[['Use map to double each number and return a list.','list(map(lambda v: v*2, x))',[1,3],[2,6],[-2],[-4],[],[]],['Filter the list to keep only positive values.','list(filter(lambda v: v>0, x))',[-1,0,5],[5],[],[],[1,2],[1,2]]],
[['Convert text to an integer. Return -1 on ValueError.','!try:\n        return int(x)\n    except ValueError:\n        return -1','5',5,'abc',-1,'0',0],['Divide 12 by x. Return 0 for a zero divisor.','12 / x if x else 0',3,4,0,0,-2,-6]],
[['Given the contents of a text file, count its nonempty lines.','len([v for v in x.split("\\n") if v.strip()])','a\n\nb',2,'',0,'one',1],['Given a decoded JSON object, count its items array. Missing means empty.','len(x.get("items", []))',{items:[1,2]},2,{},0,{items:[]},0]],
[['Define a Box class with a value attribute and return that attribute for x.','!class Box:\n        def __init__(self, v):\n            self.value = v\n    return Box(x).value',4,4,0,0,'hi','hi'],['Create a class with a method that doubles a number and return its result.','!class Scale:\n        def double(self, n):\n            return 2*n\n    return Scale().double(x)',3,6,-1,-2,0,0]],
[['Import math and return the square root of x.','!import math\n    return math.sqrt(x)',9,3,0,0,81,9],['Use math.ceil to round x up to an integer.','!import math\n    return math.ceil(x)',1.2,2,-1.5,-1,4,4]],
[['Use an iterator to return the first value of a nonempty list.','next(iter(x))',[2,4],2,[1],1,[-3,5],-3],['Sum the squares of the numbers using a generator expression.','sum(i*i for i in x)',[2,3],13,[],0,[-1],1]],
[['Write a wrapper that adds 1 to the result of squaring x.','!def wrap(f):\n        return lambda n: f(n)+1\n    return wrap(lambda n: n*n)(x)',3,10,0,1,-2,5],['Wrap a function that uppercases text so the result is enclosed in brackets.','!def wrap(f):\n        return lambda s: "[" + f(s) + "]"\n    return wrap(lambda s: s.upper())(x)','hi','[HI]','','[]','Sky','[SKY]']],
[['Return the shell command to create a virtual environment named x using python -m venv.','"python -m venv " + x','dev','python -m venv dev','env','python -m venv env','test','python -m venv test'],['Given a pinned requirement, return its package name without the version.','x.split("==")[0]','requests==2.0','requests','pip==24','pip','numpy','numpy']],
[['A budget tracker receives [budget, expense, ...]. Return the remaining balance.','x[0]-sum(x[1:])',[50,20,15],15,[10,20],-10,[100],100],['A quiz tracker receives a nonempty list of scores. Return the whole-number average rounded down.','sum(x)//len(x)',[90,85],87,[20,10,0],10,[100],100]]
];
function challenge(i,j){
 const [prompt,expr,a,b,c,d,e,f]=bank[i][j];
 return [prompt,'def solve(x):\n    '+(expr.startsWith('!')?expr.slice(1):'return '+expr),'python',[[a,b],[c,d],[e,f]]]
}
return {challenge};
})();
